# 09 · QA gauntlet

Project: Weather App

Run the acceptance list on the frozen build. Log pass, fail or not applicable with a command result, file, image or tested address under “QA results” in `kit/PROGRESS.md`.

Planner's ruling, Dec 4, 2026: at most `work.gauntletPasses` full passes of this list (3). Reason: a fourth full pass that finds nothing new is time taken from the picture. Fallback: after the last full pass only what changed is checked again, and what still fails is reported as open.

After fixes, recheck what changed. Report remaining failures and what was tried. A check that still fails after the last pass is listed in `BUILD COMPLETE` as an open item and is never called a pass; it does not hold `BUILD COMPLETE` (Planner's ruling, Dec 4, 2026; `AGENTS.md`, Stop conditions). For readiness and below-minimum decisions, see `kit/07-QUALITY-BAR.md` and `kit/shared/HOUSE-RULES.md`, Seeing the work. See `kit/shared/closing-blocks.md` for handoff.

## The product (games, interactive 3D, apps and sites)

Verify startup, main tasks, input, layout and accessibility on the intended devices. Test state, reloads, links and fallback behavior where promised. Keep evidence from real use.

Devices. Nobody in the build has a real phone or tablet. Every check below runs in a desktop browser at the three reference frames of `kit/spec/SCREENS.md`, The three reference frames (the config block `sizes`), and at 1920 by 1080 px. The iPad and iPhone frames are emulated: the frame's size, its pixel ratio, touch events in place of a pointer, and the top and bottom insets. What emulation does not prove is said in the log beside each such check: a real finger, a real phone's speed and heat, the device's own keyboard and bars, a real screen reader's voice. Brandon's own look on his phone is invited and never required; no check waits for it.

Evidence. Each line is logged as pass, fail or not applicable under "QA results" in `kit/PROGRESS.md`, with the address tested, the frame size, and a capture, a command result or a recording. Captures are taken in `mode=capture` in Showcase mode unless the line says Live mode, so the same check gives the same picture twice (`kit/05-ARCHITECTURE.md`, Modes and Determinism). The files are kept where `kit/05-ARCHITECTURE.md`, Folders, puts QA evidence.

The paths a visitor takes:

| No. | Path | What must be true | Proof kept |
|---|---|---|---|
| P1 | Cold open of the working address, signed out, in a fresh browser profile, on the three reference frames and at 1920 by 1080 px | The app opens on Now with no sign-in, no error and no request to any host but those of `kit/spec/DATA.md`, 2. Sources. The opening is as `kit/spec/SCREENS.md`, 11. The installed app (R47). No frame is blank and none holds a spinner | a recording of the first 8 beats and the list of hosts called, at each of the four sizes |
| P2 | Location: allowed, refused, and outside the coverage | Nothing asks for location until "Use my location" is tapped (R37). Allowed: that place becomes the current place and its Now opens. Refused: the words of `location-off`. Outside: the words of `outside-us`, and the place in view stays (`kit/spec/SCREENS.md`, 5. States no picture shows; `kit/spec/DATA.md`, 12.6 Outside the coverage; `kit/spec/DATA.md`, 1.5 The device's position) | three captures of Search and of Places, with the emulated position named |
| P3 | Every address of `kit/spec/SCREENS.md`, Addresses, opened directly and then reloaded | The address alone draws the same screen as reaching it by taps, before and after the reload. An unknown address draws Now. The paths work under `#/` if the working host needs it (R07) | one capture per route by address and one by taps, compared; 14 routes |
| P4 | The 16 screens on the three layouts | Every word and number equals `kit/spec/SCREENS.md`, 4. Every screen and 6. The copy table; the tests of 7. Numbers that must agree are green; nothing but scene crosses a margin except the foot line of Places (R51) | 48 captures and the result of the agreement tests |
| P5 | The 25 kinds by `?kind=` on Now, each on the three layouts | The condition equals the words for that kind; the showcase, sky and water are that kind's; the type passes the contrast test of `kit/spec/SCREENS.md`, 8. Type, spacing and legibility over live weather; the date line does not carry the word "Showcase", because these are `capture` frames (P19) | 75 captures and the contrast results (config block `kinds`) |
| P6 | Turning the hours on iPad and iPhone, and the three ways back | As `kit/spec/SCREENS.md`, Screen 1. Now (R50) and `kit/spec/MOTION.md` 9.5: what changes and what stays; the ring does not turn; the way back by the word NOW, by a change of place or screen, and after `motion.hourHoldBars` bars with no touch; the address does not change and a reload shows now. Desktop Now offers no way to turn the hours | a recording of each way back on both layouts, and the address before and after |
| P7 | Search to a new place | Typing, the list, the keys and the clear button as `kit/spec/SCREENS.md`, Screen 15. Search; choosing a row opens that place's Now; `no-match` gives its two lines; the scene behind does not move | a recording on each layout |
| P8 | Places: add, edit, remove, reorder, and the limit | As `kit/spec/SCREENS.md`, Screen 16. Places (R13, R33, R34, R35): the saved order holds after a reload; the current place cannot be removed; the thirteenth place is refused with its line; paging works on iPhone | a recording on each layout and the stored list before and after |
| P9 | The Map: four layers, pan, zoom, the time bar | One map and one camera across the four layers (every city's dot within 0.5 px); pan and zoom stay inside R23; play runs as R27; the stamp reads NOW, UPDATED or FORECAST as `kit/spec/DATA.md` 6.5 How old data is marked gives | 12 captures (four layers, three layouts), a recording of one play, the dot test's result |
| P10 | Storm, and the Warning sheet scrolled to its end | The facts and the rod as `kit/spec/SCREENS.md`, Screen 13. Storm; the sheet opens without moving the scene, scrolls to its last line, and closes by each way named; on iPhone the storm's top stays in view above the sheet | a recording on each layout and a capture of the sheet's last line |
| P11 | The eleven states of `kit/spec/SCREENS.md`, 5. States no picture shows, forced by `state=` at the three sizes | Exactly the words given; the scene keeps moving; no spinner, grey box, red colour or exclamation mark | 33 captures and the motion test's result |
| P12 | Offline and old data, for real | With the network cut after one visit the shell opens and the stored data shows with the Updated words; with fixtures aged past each limit the note or the fallback of `kit/spec/DATA.md` 6.5 How old data is marked and 12.1 Which state of the screens holds appears, word for word; no forecast is passed off as a reading | captures with the network cut and with each aged fixture |
| P13 | Keyboard alone | Starting on Now, every screen and the Sources page is reached and left; the focus ring is in the frame and unobscured at every stop; no control is unreachable (`kit/spec/SCREENS.md`, 9. Reach and comfort) | the script's log and a capture at each stop |
| P14 | Names read aloud | The accessibility tree at each of the 16 screens and on the Sources page holds every name in the table of `kit/spec/SCREENS.md`, 9. Reach and comfort, and no control without a name; the hour ring's value is the hour shown. This is a check of the tree, not of a screen reader's voice | the tree, saved per screen |
| P15 | Reduced motion | The `comfort` test of `kit/spec/MOTION.md` 12.15 is green; every move is a 1-beat fade; the Map does not play by itself; the weather keeps moving | the test's result and a recording of three moves |
| P16 | Pointer against finger | With a pointer a drag on a large object turns the view and changes no word (R10). With a finger nothing turns the view; a sideways swipe outside the ring's band changes place and a drag inside it turns the hours (R50) | the scripted drags' results on Desktop 1, iPad 1 and iPhone 1 |
| P17 | The installed app and its opening | Opened at the manifest's start address in the iPhone frame with the display mode forced to standalone, it is full screen; the manifest gives the icon in its four sizes and the name `app.shortName`; the first launch, a later launch and a return within 30 minutes are as `kit/spec/SCREENS.md`, 11. The installed app; no install button or hint is ever shown. The log says this does not prove a launch from a real home screen | a recording of each of the three launches |
| P18 | The Sources page | At `/sources` every credit line of `kit/spec/DATA.md` 12.4 Credit lines stands character for character; in Showcase mode the first line is "Showcase day. Not real weather."; on a recorded day the page begins "Recorded day. Real replies, played back." and no line says "Not real weather" (`kit/spec/DATA.md`, 10.12 Recorded days); Back returns to Places | a capture on each layout, one more on a recorded day, and the text compared |
| P19 | Showcase mode says so | Wherever `kind`, `time` or `data=showcase` is in force and the mode is not `capture`, the date line on Now ends with the word "Showcase". A recorded day played in `mode=live` by `?recorded=<id>` ends the date line " · Recorded" in its place, and the Sources page says so (P18). In `capture` frames (the film, the loop, every unit still and unit clip) neither word is drawn. `kit/spec/DATA.md` 10.1 What it is, and where the app says so, and 10.12 Recorded days own the rule | on each layout, a picture of the page in `mode=live` with `data=showcase` that shows the word, and a `capture` frame of the same address without it; the same pair for one recorded day |
| P20 | The review menu | It opens only with `review=1`, sets its nine things, and is in no capture frame (`kit/spec/SCREENS.md`, 10. The review menu) | the page's elements without the query, and two capture frames compared |
| P21 | Live mode against the real sources, at the working address | This line is the proof that the app works on the real sources. A visitor who opens the working address signed out, in a fresh browser profile, and searches a place gets today's weather for it, with no key and no sign-in. For the five saved places of the showcase day and one searched place, the values on screen equal the sources' replies fetched in the same minute, after the rounding of `kit/spec/DATA.md`, 11. Units and rounding | a recording of the search from the cold open, and the replies and the captures, side by side, with their times in Mountain Time |
| P22 | No maker's name | No word a visitor can see, on any screen, in any state, in the page's title, in the installed app's name or in the Sources page, names Perplexity or says an AI built it. Brandon, Nov 23, 2026: "Going forward on all these projects they should never say an AI agent built it" | a search of the rendered text of every route and state, and of the built files, with its result |

## The picture

Match captures and measures to the frozen build. Compare approved views, check that no placeholders remain, and log faults, declined issues and fallbacks. For films, see `kit/shared/HOUSE-RULES.md`, Resolution and rendering, for pre-render detail checks.

| No. | Check | What must be true | Proof kept |
|---|---|---|---|
| V1 | Every unit beside its targets, on the frozen build | For each unit of the config block `units`, its four stills and its clip stand beside its approved key or its look targets (config block `keys`; `kit/06-ASSETS.md`, The approved images), captured from the frozen build and not from an earlier one (`kit/07-QUALITY-BAR.md`, Freshness and Judged stills and frames) | the pairs, with the build's revision in each file's record |
| V2 | The camera | The five tests of `kit/spec/MOTION.md` 12.15 Tests are green on the three reference frames: `level-horizon`, `framing`, `rigid-glass`, `heading`, `comfort`. The tolerances are `framing.horizonPx`, `framing.boxPx` and `framing.boxShare` | the tests' results |
| V3 | Motion | Every test of `kit/spec/MOTION.md`, 11. How motion is proven, is green: one test per law, and the checks for the named faults | the tests' results and the clips they were run on |
| V4 | The settled points | Each of SP1 to SP35 (`kit/06-ASSETS.md`, Settled differences; config block `settled`) is seen to hold on the frozen build: the build does what the list says and not what the picture shows. A difference that is not on the list is logged as a fault | one line per point, with the capture that shows it |
| V5 | No placeholder left | The placeholder counter of `kit/05-ARCHITECTURE.md`, Placeholders, reads zero on every screen, every kind and every film shot | the counter's result |
| V6 | Legibility over the weather | The contrast test of `kit/spec/SCREENS.md`, 8. Type, spacing and legibility over live weather, is green for the 25 kinds on the three layouts, with the interface on | the results; the three weakest frames as captures |
| V7 | Faults, declined issues and fallbacks | Every fallback taken, every critic's issue declined and every fault left is listed with its reason (`kit/07-QUALITY-BAR.md`, What to do with a critic's issues) | the list |
| V8 | The delivery-resolution detail check, before the final render | Stills of the hardest frames at the resolution Brandon chose (`film.finalResolution`) show no fault that the working size hid (`kit/shared/HOUSE-RULES.md`, Resolution and rendering) | the stills and the list of what was looked for |

## The film, sound and card (where applicable)

Verify requested cuts, files, timing, sound and card behavior against the plan. Check that the exported files play. See `kit/shared/HOUSE-RULES.md`, File names, Music and sound, Voiceover and Portfolio Live link.

This file gives no bar and no second of the film. When a thing happens is in `kit/spec/FILM.md` and `cut/cues.json`; the parts are those of `film.parts`.

| No. | Check | What must be true | Proof kept |
|---|---|---|---|
| F1 | The four deliverables exist under their config names | `export.files.withPrompt`, `export.files.withoutPrompt`, `export.files.loop` and `export.files.loopStill` are present, and each plays or opens from a fresh download | the names, sizes and a probe of each file |
| F2 | The cue sheet | `npm run cut` stops on no cue; the cut list has no gap and no overlap; every fixed cue of `cut/cues.json` lands on the frame of its beat in `cut/MAP.json` or the frame before (no cue snaps to a measured hit: `kit/spec/FILM.md`, The cue sheet) | the command's result and the table of cue against beat |
| F3 | Sync, proven on the recording | Sync is measured on the encoded files, not on the plan, as the `beat-sync` skill does it | that check's report for both cuts |
| F4 | The two cuts | With Prompt opens on the prompt, and the Without Prompt cut equals the With Prompt cut frame for frame from the first frame of the body (`kit/spec/FILM.md`, The opening of both cuts); the prompt text on screen is exactly `film.promptText`, character for character; both are recorded from the app with nothing standing in | the text compared, a frame of the prompt, and the result of the frame for frame compare of the two cuts over the body |
| F5 | The loop | It is `loop.minSeconds` to `loop.maxSeconds` seconds long, has no sound track, closes (the frame after its last equals its first), and is under `loop.maxMb` MB | the probe, the difference between the frame after the last and the first, the size |
| F6 | The still | `export.files.loopStill` is the loop's first frame | the two frames compared |
| F7 | Sound | The mix is at `audio.loudnessLufs` LUFS with the true peak under `audio.truePeakDb` dB; the film is music only; `elevenlabs.cap` is 0 and nothing was spent (`kit/07-QUALITY-BAR.md`, Sound checks (projects with sound); `kit/shared/HOUSE-RULES.md`, Music and sound and Voiceover) | the loudness measure and the spend record |
| F8 | The music file | The track in the mix is the file of `music.file` with the hash `music.sha256` | the hash |
| F9 | Names | Every delivered file follows `kit/shared/HOUSE-RULES.md`, File names | the list of names |
| F10 | The portfolio package | The package check of the `film-finish` skill is green, and the card behaves as `kit/shared/HOUSE-RULES.md`, Portfolio Live link, asks | that check's report |
| F11 | No maker's name in the film | No frame of the app inside the film names Perplexity or says an AI built it; the prompt opening is the one place the film shows how it was asked for | a search of the app frames' text |
| F12 | Every bar has a cue | `bar-change` is green: every bar of the body has at least one cue (`kit/spec/FILM.md`, Tests the film adds) | the result of `npm run cut` |
| F13 | Animations on the music | `event-on-beat` is green: the clear instant of every animation cue is drawn within one frame of its beat (`kit/spec/FILM.md`, Tests the film adds) | the test's table of cue, beat and drawn frame |
| F14 | The seam of every loop | `loop-seam` is green for every unit's loop and for the portfolio loop as drawn (`kit/03-METHOD.md`, Determinism and simulation caching) | the test's result, with the differences it measured for each loop |
| F15 | The bow shoots | The test of `bow.shoot` is green on the three layouts (`kit/spec/MOTION.md`, 11.1 One test per law) | the test's result and the frames of one launch |
| F16 | The real-data line stands on a recorded day | `real-data-shot` is green: every frame that shows the line lies inside one shot whose address carries the `recorded` parameter, and the id it names is a folder of `data/recorded/` (`kit/spec/FILM.md`, Tests the film adds) | the list of frames that show the line, the shot's address and the folder's listing |
| F17 | The recorded day is real | `real-data-bytes` is green: every file of that recorded day equals the SHA-256 in its manifest, the manifest says `"recorded": true`, and no file of it carries `"authored"` (`kit/spec/FILM.md`, Tests the film adds) | the manifest and the hashes, compared |
| F18 | The line's words | `real-data-words` is green: the line on the frame equals `film.realDataLine` character for character, and the film's layer draws no other text on that shot (`kit/spec/FILM.md`, Tests the film adds) | the text read from a frame beside the key's value, and that frame |
| F19 | The line is nowhere else | `real-data-only-there` is green: no frame outside that shot shows the line, and no frame of the loop does (`kit/spec/FILM.md`, Tests the film adds) | the search's result over both cuts and the loop |

## Hosting and the machine

Build from a clean clone and run the planned checks. If hosted, open the deployed product and applicable review page as a visitor. See `kit/shared/HOUSE-RULES.md`, Repos and Portfolio Live link. For this project the public review page is not hosted by the build: it is a second folder, opened from a local static server (H3a; `kit/05-ARCHITECTURE.md`, Hosting and the live address).

| No. | Check | What must be true | Proof kept |
|---|---|---|---|
| H1 | A clean clone builds | A fresh clone of `repo.url` at `repo.branch`, on a machine with nothing left from the build, installs, builds and passes `npm run hostcheck` and the tests listed under Tests in `kit/05-ARCHITECTURE.md` | the commands and their results |
| H2 | The working address | The product at `host.whileBuilding` opens as a visitor, signed out, and is the frozen revision (`kit/05-ARCHITECTURE.md`, Hosting and the live address) | the address, the revision it reports and a capture |
| H3 | The folder for Brandon's own hosting | The built app folder opens from a plain static host with no server of its own | the folder's listing and a capture from a local static server |
| H3a | The public review page | It is a second folder, built from `review/` by `npm run review`, and never part of the app's folder. Opened from a local static server in a fresh browser: the Without Prompt cut is the first thing on the page and plays, and no other cut is on it; the page's copy of the film is 1920 by 1080 and under 100 MiB; the two sentences of `kit/spec/FILM.md`, The real-data line, stand under the film; the working address is nowhere on it; no line names a tool or says who built it. The folder is committed to `repo.soundRepo` (`kit/05-ARCHITECTURE.md`, Hosting and the live address) | the folder's listing, a capture, a frame of the film playing, and the commit's id |
| H4 | Paths | Every route opens directly and after a reload on the working host, by real paths or under `#/` as Phase 0 found (`kit/spec/SCREENS.md`, Addresses, R07) | P3's result on the working host |
| H5 | The shipped size | The built app's size and its largest files are inside the host's limits and the budgets of the config block `perf` | the measured sizes |
| H6 | Speed on the three frames | The frame rate on the three reference frames and at 1920 by 1080 px meets the config block `tiers` on the build machine; on emulated phones this is a measure of the machine, and the log says so | the measures |
| H7 | The maker's record in the published bytes | The published files are scanned for a maker's name in their metadata, and none of the app's files carries one (`kit/06-ASSETS.md`, The maker's record inside the pictures (C2PA)) | the scan's result |
| H8 | The scheduled job | The job of `kit/spec/DATA.md`, 6. The scheduled job and the data repo, ran on its own schedule with nobody starting it, published to the base address of `kit/spec/DATA.md` 6.3 (`repo.dataRepo`, or this repo when there is no data repo, 6.7), and the app read its newest file | the job's run log, the file's time and the app's stamp, in Mountain Time |
| H9 | The Vercel pass | Done, with its address, or owed, with what Brandon was asked and when | the address or the question |

## The repo

Verify the README, asset records, approved references, required files and the decision log. Check that no secrets are tracked and the intended revision is pushed.

| No. | Check | What must be true | Proof kept |
|---|---|---|---|
| G1 | `README.md` | It says what the app is, how to run and build it, where the data comes from and how to host it; it carries the two sentences that say which frames of the film are real data (`kit/spec/FILM.md`, The real-data line); and it names no maker | the file |
| G2 | The approved references | Every file under `references/approved/` matches `references/approved/MANIFEST.sha256` | the check's result |
| G3 | The asset records | `kit/06-ASSETS.md`, Generated and working pictures, Third-party files and What is committed are true of the repo | a listing compared with the records |
| G4 | `kit/PROGRESS.md` | Every phase before Phase 6 is marked done with its gate's evidence, Phase 6 holds every step done so far, and "QA results" holds this list | the file |
| G5 | The decision log | Every fallback taken and every ruling made in the build is logged with its reason | the log |
| G6 | No secret | No key, token or password is tracked in any revision of the branch | a scan's result |
| G7 | No music in the public repo | The music file is in `repo.soundRepo` only, and no revision of the public repo holds it | a search of the history |
| G8 | No large file | No tracked file is over `repo.maxFileMb` MB | the largest files' sizes |
| G9 | The pushed revision | The frozen revision is pushed to `repo.branch`, and it is the one the working address serves | the revision's id in both places |
