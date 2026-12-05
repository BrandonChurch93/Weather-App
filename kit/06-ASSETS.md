# 06 · Assets

Project: Weather App.

## The approved images

Brandon's words of approval:

- Dec 4, 2026, 12:56 PM MT, on the 25 showcases, the 39 icons on platforms and cut free, the 22 glyphs and the hybrid desktop: "Awesome, everything here looks incredible". In the same message, on the desk scene: "I really like that scene that you showed where it was like the three devices sitting on a desk. I definitely want that in the video showcase."
- Dec 4, 2026, 4:23 PM MT, on the 48 screens, the three sheets of them and the desk scene, as on the review page (pictures as of 4:10 PM MT): "Everything here looks great! You've done a wonderful job. Now what you do is make the plan and I need you to provide me a starting document to hand to the chat so that they can start working from beginning to end."
- Reference rounds kept: only the pictures those two messages cover. Every earlier round is left out of the repo or is a working picture in `references/drafts/`.

Pinned by SHA-256 hash in `references/approved/MANIFEST.sha256`.

MEASURED Dec 4, 2026: 178 approved pictures, 334,872,768 bytes, the largest 8,493,596 bytes. Each has a key id in `keys` in the config. Paths below are under `references/approved/`, except the contact sheet, which is `references/contact-sheet.jpg`.

| File or folder | Target for |
| --- | --- |
| `screens/desktop/` (16 files, 2816x1584) | `desktop-01` to `desktop-16`. The look, layout, words and numbers of each of the 16 screens in the desktop layout, 1408 by 792 CSS px. Target of the screen units and of `interface` |
| `screens/ipad/` (16 files, 2388x1668) | `ipad-01` to `ipad-16`. The same 16 screens in the iPad layout, 1194 by 834 CSS px |
| `screens/iphone/` (16 files, 1179x2556) | `iphone-01` to `iphone-16`. The same 16 screens in the iPhone layout, 393 by 852 CSS px |
| `showcases/` (25 files, 2816x1584) | `showcase-<kind>`, one for each of the 25 kinds. The large glass sculpture with its weather over the water, no type. Target of the 25 kind units. An iPad, iPhone or close-up still of a kind is judged beside its showcase key plus `ipad-01` or `iphone-01` for the layout |
| `icons/platform/` (39 files, 2816x1584) | `icon-I01` to `icon-I39`. Each small glass icon on its plate. Target of the unit `icons` |
| `icons/free/` (60 files, 512x512, clear background) | `free-<name>`. The 39 weather icons cut free and 21 other glyph files. The 22 glyph names use 22 files: the Wind glyph is `free-wind`, which is also icon I25. Target of the units `icons` and `glyphs` at small size |
| `film/Weather App - Desk Scene - 2816x1584.png` | `film-desk`. The three devices on a desk. Target of the unit `desk` |
| `sheets/` (5 files) | `sheet-desktop`, `sheet-ipad`, `sheet-iphone`, `sheet-showcases`, `sheet-icons`. Overviews of the sets above. Never a critic target |
| `contact-sheet.jpg` | First-status overview; not a critic target |

- Never regenerate, replace, or alter approved images. Verify hashes every task.
- Frame usage: the approved pictures are references only. No approved picture is drawn whole in the app or in the film. Two exceptions: the Phase 1 rough cut (the animatic) is cut from them, and one may stand in for a scene that is not built yet when it is named as a stand-in on screen and in the status. No approved picture is a backdrop: every object in them is rebuilt in real 3D, and the type is real type.
- `references/drafts/` holds earlier rounds (and any spike). Read only. What is in it: `references/drafts/README.md`. Nothing there is approved or a target. The street stills, the home screen and the two app icon candidates are working pictures, not targets.
- What the pictures fix and what they do not. They are generated plates with browser type set over them. They fix the look, the layout, the words and the numbers. They show no motion.

### Settled differences

- `settled` and `settledAll` in config list intentional differences from approved images; there the kit wins, elsewhere the image wins.
- Only Brandon adds a settled line. Log any unforeseen conflict in `kit/PROGRESS.md` and stay closest to the approved image.

A clash with the second bullet, stated openly. The template says "Only Brandon adds a settled line". The list below, SP1 to SP35, was written by the planner before the handover. Planner's ruling, Dec 4, 2026: none of the 35 is Brandon's word. The planner gave him the whole list with the plan document at the handover, as rulings he may strike, and at the handover he had not ruled on any of them. Each is a place where the pictures disagree with each other, with the real data, or with what one piece of glass can be, and in the planner's judgement none changes a major part of the look. He strikes any point with one line in the chat, and a struck point stops being one. From the handover on, the template's rule holds as written: the build adds no settled line. A difference that is not on this list is handled as `AGENTS.md`, Never waiting on Brandon, says: do what serves the picture best, log it, and show it under the words "Differs from the picture" in the next status. Nothing waits for it. A major change to the look is the one case that is shown to him first, with a picture, while the rest of the work carries on. His words (setup form, Dec 3, 2026): "if something huge comes up that changes a major part of the visual side of the application that needs to come to me and get approval first".

How to read the list:

- Cite a settled point by its id. The last column names the file and place that owns it; where this table and its owner differ, the owner wins.
- SP1 to SP25 are rows 1 to 25 of `kit/spec/SCREENS.md`, section 12. SP26 to SP35 are planner's rulings, Dec 4, 2026, owned by `kit/spec/MOTION.md`.
- `settledAll` holds SP20 and SP27. SP20 holds on every approved picture, because no still shows motion or a pressed, hover or focus look. SP27 holds on every picture that shows round glass.
- SP19 and SP21 touch no picture: in SP19 the pictures are right and the data was corrected; in SP21 there is no picture to compare with.
- The key ids each point touches are in the config under `settled`. `settledAll` in the config is the list of the two ids that hold on every picture.

| Id | What the pictures show | What the app does | Owner |
| --- | --- | --- | --- |
| SP1 | The four map layers do not register with each other (on iPad a city moves up to 23 px between layers). | One map; a city is at one point on every layer. | `kit/spec/SCREENS.md`, section 12, row 1 |
| SP2 | The wording of the warning is sample text. | The weather service's own words, in the seven parts of screen 14. | `kit/spec/SCREENS.md`, section 12, row 2 |
| SP3 | iPhone 1 has no written sentence. | Stays so: the phone Now has no sentence. | `kit/spec/SCREENS.md`, section 12, row 3 |
| SP4 | On the cloud layer the storm heap over Georgia and the puffs over Colorado were added by the planner. | Cloud comes from the data; the showcase data says the same. | `kit/spec/SCREENS.md`, section 12, row 4 |
| SP5 | iPhone 9 to 12 show a fixed view of the Mountain West with a chosen set of chips; Atlanta and its storm are off the picture. | The view is live; chips follow R24; the storm is reached by a storm pointer or by panning. | `kit/spec/SCREENS.md`, section 12, row 5 |
| SP6 | Desktop 15 lists Seaside, Oregon third. | Results are in order of population. | `kit/spec/SCREENS.md`, section 12, row 6 |
| SP7 | iPhone 16 shows four cells and leaves Seattle out. | Page 1 on iPhone is the first four in saved order: Denver, Nampa, Seattle, Atlanta. | `kit/spec/SCREENS.md`, section 12, row 7 |
| SP8 | The hour charts on Wind, Humidity and Pressure label the first column "8 PM" and put the reading now under it. | The first column is "NOW" and equals the reading. | `kit/spec/SCREENS.md`, section 12, row 8 |
| SP9 | Short and long forms of the same words are mixed between pictures (GUST and TOP GUST, HAIL and LARGEST HAIL, 11 PM EDT and 11:00 PM EDT, Storms and Thunderstorms). | One canonical form and one short form, each in named places. | `kit/spec/SCREENS.md`, section 12, row 9 |
| SP10 | The Pressure pictures show "SEA LEVEL 1013 hPa". | Not built: the unit list has no hPa. | `kit/spec/SCREENS.md`, section 12, row 10 |
| SP11 | iPad 9 to 12 leave out Los Angeles and Chicago. | Correct by the collision rule (R24); they return when there is room. | `kit/spec/SCREENS.md`, section 12, row 11 |
| SP12 | iPhone 14 stops after SOURCE; no picture shows the last three parts in full. | The sheet scrolls through all seven parts. | `kit/spec/SCREENS.md`, section 12, row 12 |
| SP13 | The iPhone pictures draw a status bar, a home bar and, on iPhone 15, a keyboard. | The device draws them; the app draws them only with chrome=1. | `kit/spec/SCREENS.md`, section 12, row 13 |
| SP14 | On iPhone 1 the rows of the four readings are 23.5 px apart, too small to tap one by one. | The four readings are one control. | `kit/spec/SCREENS.md`, section 12, row 14 |
| SP15 | The wind chip on Desktop 11 and iPad 11 has no "Gusts 17"; the chips on iPhone 10 and iPhone 12 have no notes. | Notes follow one rule at every size. | `kit/spec/SCREENS.md`, section 12, row 15 |
| SP16 | Now labels the sun reading "SUNSET" while the page is called "Sun". | Both stand: the label names the next sun event, the page keeps its name. | `kit/spec/SCREENS.md`, section 12, row 16 |
| SP17 | Now has four readings and no Moon. | Stays so; Moon is reached from the bottom row. | `kit/spec/SCREENS.md`, section 12, row 17 |
| SP18 | No chance of rain on Now's week row. | Stays so; chance of rain by day is on This week. | `kit/spec/SCREENS.md`, section 12, row 18 |
| SP19 | The tables the pictures were made from hold a sunset of 8:31 PM and a Denver cloud cover of 40. | The values on the pictures stand (8:30 PM and 70%); the showcase data is corrected to match. No picture differs. | `kit/spec/SCREENS.md`, section 12, row 19 |
| SP20 | No motion, no hover, pressed or focus look, no move between sizes. | Laws M1 to M11 of kit/spec/MOTION.md; sections 4 and 9 of kit/spec/SCREENS.md. | `kit/spec/SCREENS.md`, section 12, row 20 |
| SP21 | No picture of Add, Edit, RECENT, the storm pointer, the warning line on Now, the travelling label, the Short and Glance layouts, or any state of SCREENS section 5. | Built from kit/spec/SCREENS.md and proven by its tests. There is no picture to compare with. | `kit/spec/SCREENS.md`, section 12, row 21 |
| SP22 | The date, place and weather look like a real evening. | The showcase day is written by hand; on Now's date line it carries the word Showcase, except in `capture` frames. The film, the loop, every unit still and every unit clip are `capture` frames. | `kit/spec/SCREENS.md`, section 12, row 22 |
| SP23 | The Moon pictures read "16%" and MOONRISE "8:54 AM"; the Sun pictures read LAST LIGHT "9:02 PM". | The computed values stand: "21%", "10:45 AM", "9:03 PM". | `kit/spec/SCREENS.md`, section 12, row 23 |
| SP24 | On iPad 1 the hour ring is about 4% taller than wide (359 by 372 px along its centre line). | A true circle of radius 183 px. | `kit/spec/SCREENS.md`, section 12, row 24 |
| SP25 | No picture shows the word "Sources" on Places, or the Sources page. | Built from kit/spec/SCREENS.md (R51 and The Sources page). | `kit/spec/SCREENS.md`, section 12, row 25 |
| SP26 | The rainbow and the halo are drawn a little differently on each picture (on iphone-01 the limb ends about 0.07 m higher; on the rainbow showcase the foot stands about 0.04 of the sculpture's width further out). | The bow and the halo are the sculpture's own and stand where the rule puts them; the real sun and moon stand where they truly are. | `kit/spec/MOTION.md`, 3.6 |
| SP27 | Round glass is drawn about 4% taller than wide. | Round glass is true circles. | `kit/spec/MOTION.md`, 12.6 |
| SP28 | The iPhone Humidity picture has its horizon at row 540. | The five reading pages share one camera on each layout; iPhone Humidity's horizon is 519. | `kit/spec/MOTION.md`, 12.6 |
| SP29 | The Sun's arch on iPhone is a different shape from the arch on desktop and iPad. | Two makes of the arch: wide on desktop and iPad, narrow on iPhone. | `kit/spec/MOTION.md`, 12.6 |
| SP30 | This week's pillars on iPhone are narrower for their height than on the other two. | The iPhone pillars follow the picture's heights and the group's box, not its widths. | `kit/spec/MOTION.md`, 12.6 |
| SP31 | Tonight's ribbon sits over the horizon on iPhone and under it on the other two. | The ribbon hovers 0.11 m on iPhone and 0.02 m on desktop and iPad; the glass is the same. | `kit/spec/MOTION.md`, 12.6 |
| SP32 | The two rows of iPhone Places cannot both stand on one flat sea under a level camera. | The near row as pictured; the far row in true perspective. | `kit/spec/MOTION.md`, 12.6 |
| SP33 | The Storm sculpture on iPhone is narrower for its height than on desktop and iPad. | A narrower make of the same storm on iPhone. | `kit/spec/MOTION.md`, 12.8 |
| SP34 | The four map layer pictures of a layout differ by up to about 20 px. | One camera for the four layers; it follows the rain layer's picture. | `kit/spec/MOTION.md`, 12.7 |
| SP35 | The plates of the platform row are a different real size on each layout. | The plates change size between layouts, and only inside a move between layouts; all other glass is rigid. | `kit/spec/MOTION.md`, 12.3 |

### The maker's record inside the pictures (C2PA)

Planner's ruling, Dec 4, 2026.

- MEASURED Dec 4, 2026: 40 pictures under `references/` carry a C2PA record inside the file that names "Perplexity Computer" as their maker. 36 are approved pictures: 31 of the 39 icons on platforms, the desk scene and 4 of the 5 sheets. 4 are working pictures in `references/drafts/pictures/`. The record is not visible in the picture. No screen, showcase or cut-free piece has it.
- In `references/` every picture is kept bit for bit. Reason: the manifest's hashes are the proof of what Brandon approved. Never strip, re-save or re-encode a file there.
- Any copy the build publishes is encoded again with its metadata stripped: the app's still pictures, the review page, the portfolio package.
- The host check scans the published bytes for the name, so a copy that still carries the record fails the check.
- `.vercelignore` leaves out `/references/`, so the approved files are not served by the app's host.
- The typed prompt of the film is the one place the name is meant to be seen (`film.promptText`, With Prompt cut only).

## Generated and working pictures

- Scope: what the picture models may make for this project is listed in `kit/03-METHOD.md`, Where image generation and other tools help: the hand photographs and the street's starting stills, the home screen's icons, studies of a single object from a new side, and fine surface maps for cast glass (kept with their recipe in `assets-src/<part>/`). Working pictures go in `references/working/`. Generated video is allowed for the street shots only, and only under the Notes permission of the opener (`AGENTS.md`, permission 2), at most `film.street.maxClips` clips. Never generated: a frame of the app, a sky, a cloud, rain or a map. Those are drawn by the build.
- Pass approved images as references. Cap: `work.takesPerAsset` takes per asset.
- Not critic targets unless Brandon approves them. Attach kept images in delivered status messages (`kit/shared/HOUSE-RULES.md`, Seeing the work, rule 4).
- Forbidden content: no real people's faces; no brands or logos; no text that was not asked for; nothing in the app, its host or any picture the app shows that names Perplexity or says an AI built it (Brandon, Dec 2, 2026, 1:23 PM MT: "everything should point of our sale and nothing to perplexity" ("sale" is read as Vercel: a reading, not his wording; see `AGENTS.md`, What you are making); Brandon, Nov 23, 2026: "Going forward on all these projects they should never say an AI agent built it").

## Terms of the tools

- In Phase 0, log output terms of each image/sound tool in `ASSETS.md` (tool, URL, date, video/web rights). Label claims per `kit/shared/HOUSE-RULES.md`, Reporting.
- Prefer models clearly allowing these outputs. Keep approved images; flag clear restrictions under "For Brandon to decide" in `kit/PROGRESS.md` without blocking work.
- UNKNOWN today: which model made each approved picture is not recorded in this kit, except the six close views on the working sheet "The Clock in Every Weather" (`references/drafts/README.md`). The Phase 0 log covers the tools the build itself uses.

## Music and sounds (projects with audio)

- See `kit/shared/HOUSE-RULES.md`, Music and sound (log Brandon's supplied music in `ASSETS.md` as cleared; never raise licence questions).
- The film's track (`music.file`), which Brandon accepted, is logged in `ASSETS.md` the same way as music he supplies, and the builder raises no licence question about it. Planner's ruling, Dec 4, 2026.
- Each kept generated sound gets a row in `ASSETS.md` and a committed record in `audio/records/<cue-id>.md` (tool/model, prompt, settings/seed, credits, takes, measured length/loudness/peak, listening status `UNKNOWN`, date).
- The track's record is `audio/records/music.md` in this repo. The planner writes it when a track is accepted: how the track was made (the tool, the model, the plan of sections, the seed, the date), its length, tempo, loudness and hash, and the credits it used. It holds no audio. The build reads it and does not write or change it.
- The film has music only, and the app is silent. The music is one track, made and accepted. It was made with ElevenLabs (Eleven Music) in the planning chat on his word of Dec 4, 2026, 8:00 PM MT ("Sure go ahead and do that. Make the track and share it here in the chat and will review it together."). He accepted it, Dec 4, 2026, 9:41 PM MT: "This song is perfect!" The build makes no music. If he ever supplies another file, `kit/spec/FILM.md`, If the track changes, holds.
- STATED, read Dec 4, 2026: ElevenLabs' music terms allow commercial use on paid plans except "film, TV, radio, and Studio Games" and do not define "film" (https://elevenlabs.io/music-terms). Brandon was told this before he said go. The builder raises no licence question about the track.
- The track: `Weather App - Track - 1m50s.wav`. It is 1 minute 50 seconds long, at 105 beats a minute: 46 bars and a ring-out. `music.file` holds its name and `music.sha256` its hash.
- The track lives in the private sound repo (`repo.soundRepo`), cloned at `audio/private/`, and is never committed to this repo while it is public. What is committed here is its hash, its map and the cue sheet (`AGENTS.md`, Sound).
- `elevenlabs.cap` is the build chat's own ElevenLabs budget and it is 0. The build chat makes no music and no generated sound, so the bullet above on kept generated sounds has nothing to record unless Brandon's opener names a cap.

## Built assets

### Sizes and formats

- Geometry: `binary glTF (.glb), one file per part, each saved with the script that made it; a form built in code has no file`.
- Textures: `PNG for data maps (normal, relief, light), kept linear; WebP for colour pictures, sRGB; no GPU-compressed set is planned, because the world is drawn and the maps are few and small. One set serves the web and the film.` Starting choice, planner's ruling, Dec 4, 2026; if Phase 0's measurements of the heavy test scene show texture memory is the limit, the build moves to KTX2 with a PNG fallback and logs it.
- Size cap: every committed file under `repo.maxFileMb` MB (`kit/shared/PERPLEXITY-FACTS.md`, Hosting limits).
- Published still pictures (the app's fallback stills, the home-screen icons, the review page, the portfolio package) are encoded by the build from its own renders, with no metadata (The maker's record inside the pictures, above).

### Recipes

Every loaded asset has a committed text recipe in `assets-src/<part>/RECIPE.md` (files, tool/version, inputs, prompt/command, takes, why kept, date) sufficient to rebuild it.

## Third-party files

### Where to look

- Public domain and CC0 collections first (`NASA and NOAA for sky, moon and weather data; the sources named in kit/spec/DATA.md for the weather itself`), plus SIL Open Font License fonts served from the app.
- The font is Inter, under the SIL Open Font License 1.1. A copy and its licence text are in `references/drafts/layouts/fonts/` (`InterVariable.ttf`, `LICENSE.txt`). The licence text ships beside the font in `public/fonts/`.
- The stars: the HYG database (Hipparcos, Yale, Gliese), kept by David Nash at https://codeberg.org/astronexus/hyg (older copy: https://github.com/astronexus/HYG-Database). STATED on that page, read Dec 4, 2026: the current file is HYG v4.4, `hyg/CURRENT/hyg_v44.csv.gz`, and "This work is licensed under a Creative Commons Attribution-ShareAlike 4.0 International License." Licence address: https://creativecommons.org/licenses/by-sa/4.0/ . It allows commercial use. It asks for three things: credit, a link to the licence with a note of what was changed, and that a changed copy of the data is shared under the same licence.
- What that means here. The cut-down star file the app loads (stars of magnitude 6.5 and brighter, `kit/03-METHOD.md`, part 4, Sky and light) is a changed copy, so it carries the same licence: say so in its `RECIPE.md` and in `ASSETS.md`, and keep the file readable in the public repo. The Sources page carries this credit, with both addresses as links: "Stars: HYG Database v4.4 by David Nash, astronexus. Licensed CC BY-SA 4.0. Cut down to the stars of magnitude 6.5 and brighter." In Phase 0 read the `LICENSE` file inside the download itself; if it says otherwise, the download's own file wins: log both and correct the credit.
- The moon's surface: NASA's CGI Moon Kit, https://svs.gsfc.nasa.gov/4720 , credit "NASA's Scientific Visualization Studio" (STATED in `kit/03-METHOD.md`, part 8, Light phenomena; its terms were not read by this file's writer: UNKNOWN). Read the page's own terms in Phase 0 and log them before use. The Sources page carries the credit. If the terms do not allow commercial use, or cannot be found, the file is not used. Fallback (Planner's ruling, Dec 4, 2026): the build makes its own moon surface ahead of time by a script in the repo (dark seas and bright highlands from seeded noise, craters as seeded rings), logs it in `ASSETS.md` as the build's own, and the Sources page carries no moon credit.
- The weather sources and their credit lines are owned by `kit/spec/DATA.md`, 12.4 Credit lines, and shown as `kit/spec/SCREENS.md`, The Sources page, says.

### Rules

- Log every external file in `ASSETS.md` (file, URL, licence, credit, date) before use.
- Only public domain, CC0, or commercial-use licences for these deliverables. No ripped assets, uncleared paid packs, or real brands/logos. Inspect before shipping.
- Every third-party file also has a line in the asset record of the part that loads it (`assets-src/<part>/RECIPE.md`) with its source address and its licence.
- A licence that asks for credit gets its credit on the Sources page, in the licence's own terms. A credit never names Perplexity.

## What is committed

See `kit/shared/HOUSE-RULES.md`, Repos and Portfolio Live link.

| Committed | Not committed |
| --- | --- |
| Scripts, configs, recipes, prompts, sound records, scorecards, logs | Unkept takes, caches, checkpoints, render frames (`out/work/`) |
| Loaded assets (`public/assets/`, `public/fonts/`, `the star file and the other data files the app loads, with their licence text; the approved pictures in references/approved/ with their manifest; references/drafts/`) under cap | Large films and full clips (deliver via chat/review page) |
| Working keys/sheets with manifests, kept stills, the music's hash, map and cue sheet (`cut/`) | Web study photos (`references/cache/`), files over cap, the music file (it stays in `repo.soundRepo`) |

Commit built binaries at unit/phase milestones, not while tuning.

A clash with the third row, stated openly. The template lists "supplied music" as committed. This repo is public while it is built (`AGENTS.md`, Git), so the music file is not committed here; its hash, map and cue sheet are. Planner's ruling, Dec 4, 2026.
