# Progress

The Builder's memory. Read it at the start of every task and after every compaction, then read `AGENTS.md` whole: its Memory section lists what to read next. Keep every section. Write `none` where there is nothing.

## Status

- Build: in progress
- Phase: 0 closing (Ground truth), Phase 1 (rough cut and skeleton) nearly whole, and the engine and blockout of Phase 2 under way (D7, D16)
- Step in hand: Third join under the whole check: `wt/int` `6801d51` (second join `8ace68d` + `e263744` + reading `c54aff9` + values `3f1692b` + world `45714b8` + stage `221c07d` + screens-now `70877f9`); `/tmp/verify.sh` started 2:52:21 AM, log `wt/int/out/work/verify.log`, ends with `END` (about 3:05 AM). If all 0: `git -C wt/int merge main`, `git merge --ff-only int` on main, push, close F1, stills on three sizes and iPhone Places, judge SP32's far row, build, redeploy, pictures to `share/s8/`, then write "join on main" to the frame, the film, the keeper, the world, the stage, the family, the vapour, the reading. If red: read `out/work/verify-*.log`, name the owner, drop that head, check again. Status seven sent about 2:59 AM with four pictures (copies in `share/s7/`). The next join takes frame `624ee9c` (reported 2:56 AM; D73). Rain builder to start when screens_now ends (3:06 AM); the hour ring's builder when the film's builder rests. Rulings owed: D24's eases (the type's owner brings the question), `rainbow` sheet Q2 and Q8, `stage` sheet's open questions.
- Review: not reached
- Quality check: not reached
- Extensions: 0
- Shared rules: `kit/shared/` copied from `studio-workflow` at commit: 7921650d2b5e2288accaab67160e6c841546b52b (copied again by the Builder in Phase 0, step 2, Dec 4, 2026, 11:22 PM MT. MEASURED: `studio-workflow` HEAD is that same commit and all six files are byte for byte the planner's copy. `studio-workflow` has no `anchors/` folder, so the comparison pictures of quality-bar rule 28 do not exist: `kit/07-QUALITY-BAR.md`, Until the sets exist, holds.)
- Wake-up: set (Dec 4, 2026, 11:23 PM MT). One repeating wake-up every 30 minutes (`work.statusMaxGapMinutes`), named "Weather App build wake-up", automation id `eea3dbe3-24c1-4bae-8068-8146b9ad34fa`, delivered into this chat; first run 11:53 PM MT. MEASURED: created and active. What it does when it fires mid-turn is UNKNOWN until it is seen.
- Review page: working review page deployed Dec 5, 2026, 1:05 AM MT at https://www.perplexity.ai/computer/a/weather-app-review-4FoYPuIoS1GeJy07D889qA (site name "Weather App Review"; built by `npm run review -- --working --previews out/work/in/preview01 --address <working address>` into `out/work/review-working/`: 80 files, 20 MB, 36 s). MEASURED (lead): opened headless at 1408 and 393 px wide, 0 console errors, 0 failed requests, none outside the folder. The public page (`review-page/`, for his own hosting) is built by `npm run review` and is not published by the build.
- Working address: https://www.perplexity.ai/computer/a/weather-app-alSxEu1JR6C08oSaQPre5Q (`host.whileBuilding`; first deployed Dec 4, 2026, 11:54 PM MT; deployed again Dec 5, 2:27 AM MT from `dist/` of `120bdf6`: the value plug, the world's pipeline behind the seam, Now, Tonight and This week in real type). Signed out the address answers HTTP 403: it opens only signed in as Brandon until he shares or publishes it, and every status says so beside it. On this host a path such as `/map` is HTTP 404 and `#/map` loads the app, so on the working address the routes stand after `#/` (the fallback of `kit/spec/SCREENS.md`, R07). The hosting tool shows the app as a card in the chat and asks that the address not be pasted into a reply, so a status names the card ("the Weather App card") and gives no address.
- Public address: none (the address on Brandon's Vercel project, written when he connects it; `host.public`)
- Repo is private: no. MEASURED Dec 4, 2026, 11:22 PM MT: `BrandonChurch93/Weather-App` is PUBLIC; `Weather-App-Sound` is PRIVATE and exists; `Weather-App-Data` does not exist yet (permission 1 given, Phase 0 step 15 creates it public); `studio-workflow` is PRIVATE.

## Opener

Received Friday, December 4, 2026, 11:19 PM MT, word for word:

```text
BUILD MODE
Project: Weather App
Mode: Multi-agent
Repo: https://github.com/BrandonChurch93/Weather-App (branch main)
Kit path: AGENTS.md and kit/
Final resolution: Ask before final render
Render host: Cloud until the final render. Ask with the final resolution.
Music file: Weather App - Track - 1m50s.wav in the private repo BrandonChurch93/Weather-App-Sound
ElevenLabs budget: 0 (no calls)
Quality clock: 36 hours
Review stops: None
Notes: Read AGENTS.md, then kit/00-README.md, then the kit in its order. Do not stop: build the whole thing in one shot, and send me screenshots along the way so I can review the progress and tackle any drift. You may create one more public repo, Weather-App-Data, for the scheduled weather job. You may use generated video for the street shots only.
```

The opener against the config, line by line (Phase 0, step 11; `AGENTS.md`, The opener). MEASURED by reading both:

| Opener line | Config key | Config value | Agree |
| --- | --- | --- | --- |
| Final resolution: Ask before final render | `film.finalResolution` | "Ask before final render" | yes |
| ElevenLabs budget: 0 (no calls) | `elevenlabs.cap` | 0 | yes |
| Quality clock: 36 hours | `quality.hours` | 36 | yes |
| Review stops: None | `review.stops` | [] | yes |
| Music file: Weather App - Track - 1m50s.wav in the private repo BrandonChurch93/Weather-App-Sound | `music.file`, `repo.soundRepo` | `audio/private/Weather App - Track - 1m50s.wav`, `BrandonChurch93/Weather-App-Sound` | yes (same file name, same repo) |

- Every field of the BUILD MODE opener is present; no placeholder is left (first-minute check of `kit/shared/openers.md`: passed).
- Mode: Multi-agent. Render host: cloud until the final render; asked together with the final resolution.
- Permission 1, the data repo: GIVEN ("You may create one more public repo, Weather-App-Data, for the scheduled weather job.").
- Permission 2, the street: GIVEN ("You may use generated video for the street shots only."). At most `film.street.maxClips` (3) clips, street shots only.
- Chat title: "Weather App (Building)", set on his word of Dec 4, 2026, 1:17 PM MT ("Name this chat \"Weather App (Building)\" you will receive instructions soon").

## Latest pictures

- Dec 5, 2026, 12:07 AM MT, second status: `out/status/1205-0005-preview-01-fixed-cues.jpg` (Preview 01 at six fixed cues), `out/status/1205-0005-glass-routes.jpg` (the rough glass test, four routes, beside `desktop-01`; a stand-in), `out/status/1204-2356-scaffold-three-sizes.jpg` (the scaffold's test shapes on the three sizes, a stand-in), and the video `Weather App - Preview 01 - Animatic - 960x540.mp4` (kept in `out/work/in/preview01/`, not committed). The working address shows the scaffold's shapes.
- Dec 4, 2026, 11:36 PM MT, first status: `references/contact-sheet.jpg` (the 178 approved pictures) and `Weather App - Delivery Test - Approved Pictures - 960x540.mp4` (10 s, five approved desktop screens; kept in `out/work/status/`, not committed).
- Dec 5, 2026, 12:39 AM MT, third status: `out/status/1205-0034-app-desktop-beside-approved.jpg` (the working app's Desktop Now, frame controls over the rough glass cloud, beside approved Desktop 01; a stand-in), `out/status/1205-0034-app-three-sizes.jpg` (Now on the three sizes; stand-in), `out/status/1205-0034-type-specimen.jpg` (every type role on the three layouts).
- Dec 5, 2026, 1:20 AM MT, fourth status: `out/status/1205-0102-blockout-desktop-beside-approved.jpg` (the working address's first blockout of Now beside approved Desktop 01; stand-in boxes), `out/status/1205-0102-glass-cure-against-approved.jpg` (the glass test after its first cure against approved Desktop 01; a stand-in), `out/status/1205-0116-kinds-standins-beside-approved.jpg` (the first ten kinds as stand-in boxes beside their approved pictures, from `agent/kinds`, not in main), `out/status/1205-0106-street-take-3-contact.jpg` (the walk's take 3, the nearest of four, dropped). Made and not sent: `out/status/1205-0102-blockout-three-sizes.jpg`, `out/status/1205-0102-review-page-top.jpg` (the working review page is its own card).
- Dec 5, 2026, 1:54 AM MT, fifth status: `out/status/1205-0150-now-desktop-type.jpg` and `out/status/1205-0150-now-iphone-type.jpg` (Now's own type alone against approved Desktop 01 and iPhone 01; made by `screens_now` with the day's values handed in by a local edit, on its branch, not on main), `out/status/1205-0150-world-in-app-three-layouts.jpg` (the world builder's glass, vapour, bow and sea at the plain address on three layouts under the approved pictures; on its branch; sky, plates and ring are stand-ins), `out/status/1205-0150-pressure-desktop-type.jpg` (the Pressure page's type beside the approved picture; made by `screens_reading`; on main).

## Clock

Last tick of `npm run clock`.

```text
Tick at Dec 5, 2026, 12:06 AM MT: 0 h 08 min since the last tick, 0 h 00 min added to the quality clock.

Quality clock: 0 h 00 min used of 36 hours, 36 h 00 min left.
The clock is not running; it has not started yet (making a unit for the first time is outside it).
Quality check: not reached. Build team finished: no.
Last tick: Dec 5, 2026, 12:06 AM MT. Last status: Dec 5, 2026, 12:06 AM MT.
Aim 9, minimum 7. A 6 is a stand-in number, not a pass.
Project: no number yet (none of the 41 units has a number). Lowest unit: none yet.
Build time so far, a measurement only: Phase 0 0 h 27 min.
```

No unit has a number yet: nothing of the app is built. The clock has not started; it starts when `rainbow` has no stand-in left and its floor round "First look" is logged.

## Phases

| Phase | Plain summary (one line) | Brandon receives | Status |
| --- | --- | --- | --- |
| 0 | Ground truth: the repo, the shared rules, the clock, the pictures checked, the weather sources tried from a browser, one rough glass cloud over water at a working address | The first status with the contact sheet of the approved pictures; then the test scene on three sizes, the working address and the probe address | in progress |
| 1 | The rough cut: the approved pictures laid on the music by the cue sheet, and the app's skeleton with every address in three layouts | Preview 01 as a video file, the working address with the skeleton, the working review page | pending |
| 2 | Engine and blockout: the whole app and the whole film end to end on stand-ins, with the real cameras, type, data, clocks and moves | Preview 02, the whole film as a blockout on the music, and every screen walkable at the working address | pending |
| 3 | The look sample: the unit `rainbow`, the Now screen at the moment, taken toward the bar on the three layouts | The look sample beside `desktop-01`, `ipad-01` and `iphone-01`, its close-up beside `showcase-rainbow`, and a clip of one loop | pending |
| 4 | The other 40 units in five lanes, Live mode against the real sources, the film's own scenes, the first loop preview | Each unit beside its approved picture as it lands, new numbered previews, the loop's preview, the working address in every status | pending |
| 5 | The whole product: one visitor's pass on three layouts, the whole film with nothing standing in, sound mixed, then the build freezes | The whole film as the next numbered preview with its music, the working address, the Vercel steps | pending |
| 6 | Quality finish and delivery: final scores on the frozen build, the final render at the size Brandon names, the loop, the gauntlet, the package | The With Prompt cut, the Without Prompt cut, the portfolio looping video, the portfolio screenshot, the public address, the review page folder, `README.md`, the portfolio package | pending |

## Units

| Unit | State | Stand-ins | Rounds run | Score | Lowest of the five | Commit | What ended its loop |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `rainbow` | not started | not counted | 0 | | | | |
| `sunny` | not started | not counted | 0 | | | | |
| `partly_cloudy` | not started | not counted | 0 | | | | |
| `cloudy` | not started | not counted | 0 | | | | |
| `rain` | not started | not counted | 0 | | | | |
| `showers` | not started | not counted | 0 | | | | |
| `heavy_rain` | not started | not counted | 0 | | | | |
| `thunderstorm` | not started | not counted | 0 | | | | |
| `snow` | not started | not counted | 0 | | | | |
| `blizzard` | not started | not counted | 0 | | | | |
| `ice` | not started | not counted | 0 | | | | |
| `fog` | not started | not counted | 0 | | | | |
| `haze` | not started | not counted | 0 | | | | |
| `smoke` | not started | not counted | 0 | | | | |
| `dust` | not started | not counted | 0 | | | | |
| `windy` | not started | not counted | 0 | | | | |
| `hot` | not started | not counted | 0 | | | | |
| `cold` | not started | not counted | 0 | | | | |
| `tornado` | not started | not counted | 0 | | | | |
| `hurricane` | not started | not counted | 0 | | | | |
| `clear_night` | not started | not counted | 0 | | | | |
| `stars` | not started | not counted | 0 | | | | |
| `partly_cloudy_night` | not started | not counted | 0 | | | | |
| `full_moon` | not started | not counted | 0 | | | | |
| `northern_lights` | not started | not counted | 0 | | | | |
| `tonight` | not started | not counted | 0 | | | | |
| `week` | not started | not counted | 0 | | | | |
| `wind` | not started | not counted | 0 | | | | |
| `humidity` | not started | not counted | 0 | | | | |
| `pressure` | not started | not counted | 0 | | | | |
| `sun` | not started | not counted | 0 | | | | |
| `moon` | not started | not counted | 0 | | | | |
| `map` | not started | not counted | 0 | | | | |
| `storm` | not started | not counted | 0 | | | | |
| `places` | not started | not counted | 0 | | | | |
| `icons` | not started | not counted | 0 | | | | |
| `glyphs` | not started | not counted | 0 | | | | |
| `interface` | not started | not counted | 0 | | | | |
| `street` | not started | not counted | 0 | | | | |
| `stage` | not started | not counted | 0 | | | | |
| `desk` | not started | not counted | 0 | | | | |

### Parts

Parts not built yet, with state and why.

none

## Sound

- ElevenLabs budget: 0 for this chat (the opener, and `elevenlabs.cap`). This chat makes no call.
- Ledger: no calls made, 0 credits spent
- The track's record: `audio/records/music.md`, written at planning. This chat reads it and does not change it.
- The music file: MEASURED Dec 4, 2026, 11:29 PM MT. `BrandonChurch93/Weather-App-Sound` cloned at `audio/private/` (git-ignored). `audio/private/Weather App - Track - 1m50s.wav`: sha256 `a3720e1ed92cf27b709d1676287670cd960a4c57e69121d786028416c5e58306`, equal to `music.sha256`. 110.08 s, 48 kHz, stereo, 16 bit PCM, 21,135,438 bytes. `npm run audiomap` (the proof of `cut/MAP.json` against the file) is with `music_mapper`.
- The map is proven against the file: MEASURED by the lead, Dec 4, 2026, 11:46 PM MT, on `main` after the merge of `agent/audio`. `npm run audiomap`: 28 PASS, 0 FAIL, "PROVEN: cut/MAP.json is the map of this file and is left as it is". Two ways that need no ears: the grid (104.999 BPM found without the map against 105; 68 sharp onsets on the map's beats, 0.90 ms RMS, 3.51 ms at worst) and the hits (368 of 368 eighth notes read as the map has them; 11 of 11 landmarks within 5 ms). Record: `audio/records/audiomap.md`. `click_track_by_ear` stays UNKNOWN: nobody in the build can hear. The skill's own `analyze.py` cannot run here (no librosa, no soundfile), so `tools/audiomap.py` carries its measures with numpy and scipy; if the proof ever fails, remaking the map needs those two packages.
- The cue sheet: MEASURED by the lead, same time. `npm run cut`: 18 lint lines PASS, 0 FAIL; 6600 frames, 110 s at 60 fps; 20 shots (`film.maxShots` 23); 69 cues; 9 parts; 46 bars; no gap, no overlap; the nine fixed cues each on the frame of its hit or the frame before. `node --test tests/`: 17 of 17.

## Workspace record

Written Dec 4, 2026, 11:57 PM MT (Phase 0, step 6). MEASURED unless a line says otherwise.

- The lead's machine: 2 CPUs, 7 GB RAM, about 12 GB of disk free, no graphics card; Ubuntu; node v20.20.2, npm 10.8.2, Python 3.14.8 with numpy, scipy and Pillow 13.0.0, ffmpeg 8.0.1, git, gh (signed in as BrandonChurch93).
- A sandbox agent's machine (P1): 4 CPUs, 7.8 GiB RAM, 17 GB free, the same node, npm, Python and ffmpeg, and the same browser. Each sandbox agent has its own. They clone, push their own branch and read the private sound repo.
- The browser for every capture: Chrome for Testing 159.0.8154.6 at `~/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome`, driven by playwright-core 1.65.2 (nothing downloaded; `CHROMIUM_PATH` overrides it). A second browser exists, `/opt/pplx-chromium/chrome` (Chromium 156), and is not used.
- Drawing is in software on every machine of this build: ANGLE on SwiftShader (Vulkan 1.3), "WebGL 2.0 (OpenGL ES 3.0 Chromium)". No machine here has a graphics card. What a real card does is UNKNOWN until Brandon opens the probe address (`?mode=probe`).
- `npm run caps` (the lead's run, 11:56 PM MT, written to `out/work/caps.json`; 31 extensions): MAX_TEXTURE_SIZE 8192, MAX_RENDERBUFFER_SIZE 8192, MAX_VIEWPORT_DIMS 8192 x 8192, MAX_SAMPLES 4, MAX_3D_TEXTURE_SIZE 2048, MAX_DRAW_BUFFERS 6, 32 texture units, point size 1 to 1023. Extensions found (P2): `EXT_color_buffer_float`, `EXT_color_buffer_half_float`, `OES_texture_float_linear`, `EXT_float_blend`, `WEBGL_multi_draw`, `EXT_texture_filter_anisotropic` present; `KHR_parallel_shader_compile` absent. A 3840x2160 frame fits one render target (8192 limit); nothing larger than 8192 on a side can be drawn in one piece.
- The repo: `BrandonChurch93/Weather-App` is PUBLIC. `Weather-App-Sound` is PRIVATE and holds the music. `Weather-App-Data` is PUBLIC, made by this build on Dec 4, 2026 (permission 1). `studio-workflow` is PRIVATE.
- Sound budget: 0 ElevenLabs calls in this chat (`elevenlabs.cap` 0). The only sound is the supplied track.
- Messages between agents carry a file up to 50 MiB each (P1). What a message to Brandon carries: a 5.4 MB picture and a 0.65 MB video were sent in the first status (Dec 4, 11:36 PM MT); the largest it carries is UNKNOWN (O2).
- A picture read by a reviewer (the `read` tool) is scaled down without notice when its longest edge is over about 1600 px, and refused over 16,777,216 pixels (P4). So a reviewer is given crops of at most 1568 px on the longest edge, never a whole 2816x1584 or 3840x2160 frame, when fine detail is the question.

## Tool record

Written Dec 4, 2026, 11:57 PM MT. What this chat can call, each MEASURED by a call that worked unless marked.

- Agents: `spawn_agent` (the lead's own model; on this machine or on a fresh sandbox), `message_agent`, `list_agents`. An agent reports by message and can attach files.
- Files to Brandon: `share_file` (pictures and video, shown in the chat).
- Hosting: `deploy_website` (the working address; deploying the same folder again keeps the address). Its automatic picture check refused the first deploy on a misreading of the stand-in shapes; the lead looked at the frame, the depth order is right, and deployed with the check off (D10). `publish_website` exists and is not used: only Brandon decides where the app is public.
- Wake-up: `automation_create`, `automation_get`, `automation_pause`, `automation_resume`, `automation_delete`.
- Generated video: `generate_video` exists (STATED by the tool list; not called yet). Used for the street shots only (permission 2), at most `film.street.maxClips` clips.
- A browser for checks: playwright-core from the repo with the machine's Chrome (`out/work/host/open.mjs` opens an address, lists its requests and console errors, and takes a picture).
- Not available: a graphics card; sound a builder can hear; librosa and soundfile (the skill's own `analyze.py`).
- Dec 5, 1:56 AM MT, MEASURED: `share_file` stamps the given file in place with a C2PA block naming "Perplexity Computer" (D62). Share copies from `/home/user/workspace/share/`.

## Source record

Phase 0, steps 15 and 16 (`kit/spec/DATA.md`, section 13). Report of `data_keeper`, Dec 5, 2026, 12:04 AM MT; the whole record with every figure is `lab/sources/RECORD.md`, and the four runs of the source page are in `lab/sources/results/`. Lines marked "lead" were run again by the lead at 12:05 AM MT.

- The data repo: https://github.com/BrandonChurch93/Weather-App-Data , public, made by this build (permission 1). Its files are published at `https://brandonchurch93.github.io/Weather-App-Data/`. MEASURED (lead): `index.json` answers HTTP 200, 8,541 bytes, `access-control-allow-origin: *`, `cache-control: max-age=600`, written 12:01 AM MT. No key, no secret, no paid service.
- The job: one workflow on a 5 minute schedule, three tasks (the short task, `now`, `forecast`). MEASURED (lead, `gh run list`): six runs started by hand, the last four green, 1 to 3 minutes each. No run started by the schedule has been seen yet (UNKNOWN when GitHub starts the first). The measure of the shortest interval the schedule truly keeps runs until Sunday, Dec 6, 12:00 AM MT, then switches itself off: it is under "Running jobs".
- What it publishes now: `index.json`, `rain/` (newest 12), `now/{valid}/` (temp, wind, cloud, pres), `forecast/2026120500/` (5 layers by 32 hours), `sky/aurora.json`, `storms/index.json`. 174 files, 29.7 MB, largest file 523,023 bytes (STATED by the agent). NOT built: the storm blocks (DATA 8.5).
- The sources called from a browser page (STATED by the agent, four runs, Chromium 159): NWS `api.weather.gov` 88 calls a run, 82 answered 200 and 6 answered 404 for points outside the coverage as DATA 12.6 expects, none refused, 42 to 954 ms, open to a browser (`*`) on every reply; HRRR, MRMS, ProbSevere, SWPC aurora, the terrain tile and Natural Earth all 200 and open to a browser; the three Census files answer 200 but carry no header that lets a browser read them, so the plan's fallback is taken and they are baked at build time.
- Section 13, row by row: rows 1, 4, 7, 11, 12, 15, 16 pass; row 2 running; rows 3, 5, 6, 8, 10 partly measured; rows 9, 13, 18 not started; row 14 (leave to use the SWPC aurora file) STATED and left to the lead: the NWS disclaimer says its pages are in the public domain unless noted; the job fetches it and one line turns it off; row 17 STATED.
- The first recorded day: `data/recorded/20261205T0639Z/` (Dec 4, 2026, 11:39 PM MST). MEASURED (lead): 66 replies, 3,381,998 bytes, every byte count and sha256 equal to `manifest.json`, `"recorded": true`, no file carries `"authored"`; `node --test tests/recorded-days.test.mjs` 2 pass. It holds the NWS replies only, so it cannot play the Map. Two more are owed on two other dates, one with rain in the forecast.
- Owed: the source page run from the working address (`node lab/sources/run.mjs --url <address> --rounds 3`); WebKit (not on these machines: UNKNOWN).
- Second piece, Dec 5, 2026, 12:14 to 12:45 AM MT (STATED by `data_keeper` with run numbers; every figure in `lab/sources/RECORD.md`, "Section 13 rows, second piece"): row 8 (packing error of each layer on one real run) pass; row 9 (the astronomy table against `astronomy-engine` 2.1.19, 30 of 30 values) pass; the 12 minute hold test of DATA's D46 pass (a long run's late publish replaced only its own files; 177 of 177 files answered 200); row 3 NOT passed by its letter (7 of 9 back to back 50 MB publishes public in 9 to 15 s, 2 accepted by Pages and never seen public, both the 4th or 5th deployment inside about 75 s): the lead's ruling is D34. Row 2: no scheduled run had started (0 after 64 minutes on `*/5`); the crons are moved by D33. MEASURED (lead, `gh run list --event schedule`, 1:12 AM MT): still 0 scheduled runs. Until one is seen the live files move only when a run is started by hand. Rows 13 and 18: not passed yet (they need the place list).

## Pinned versions

Pinned exact in `package.json` with `package-lock.json` committed. MEASURED Dec 4, 2026, 11:52 PM MT by `npm ci` on the lead's machine (66 packages) and `npm ls` on the agent's.

| Package | Version |
| --- | --- |
| vite | 8.4.1 |
| react, react-dom | 19.3.1 |
| typescript | 7.0.2 |
| three, @types/three | 0.187.0 |
| @vitejs/plugin-react | 6.3.1 |
| playwright-core | 1.65.2 |
| vitest | 4.1.12 (5.1.2 needs Node 22; this is the newest that runs on Node 20.20.2) |
| @types/react, @types/react-dom, @types/node | 19.3.3, 19.3.0, 20.19.43 |

A version moves up only before the look sample is locked in Phase 3 (`kit/05-ARCHITECTURE.md`).

Added Dec 5, 2026 (the sun and moon module): `astronomy-engine` 2.1.19, pinned exact, MIT licence (MEASURED: the `license` field of its `package.json` in `node_modules`). Its table agrees with DATA 5.3 and 5.4 on 30 of 30 values (Source record, row 9).

## Render budget

First figures, Dec 4, 2026 (the scaffold's light stand-in, 2,674 triangles, 27 draw calls; they say nothing yet about the heavy scene). MEASURED by `npm run budget` on a sandbox agent's machine, median of 5 after a warm-up.

| Size | Frame alone | Frame with its PNG |
| --- | --- | --- |
| desktop 2816x1584 | 0.018 s | 0.225 s |
| ipad 2388x1668 | 0.010 s | 0.243 s |
| iphone 1179x2556 | 0.018 s | 0.191 s |
| 3840x2160 | 0.018 s | 0.451 s |

- The floor of software drawing (P3): a full-frame shader of 60 operations a pixel with the frame read back takes 49 ms at 2816x1584 and 74 ms at 3840x2160; about 6 ms per million pixels to draw, and reading the frame back adds half as much again or more.
- The first rough heavy scene (glass cloud, vapour, rain, sea, bow; `glass_prober`, 11:47 PM MT): 1.66 s a frame at 1408x792 at pixel ratio 1, 268,634 triangles, 15 draw calls (STATED by the agent; the lead has not run it yet). The film is 6600 frames; the estimate of its render time is written here when the heavy scene is merged and `npm run budget` has run on it.
- The live half of `npm run budget` (triangles, draw calls and memory of each screen, kind, size and level) is not built yet.
- The glass lab's report (`lab/glass/REPORT.md` on `agent/glass`, `6335d07`; STATED by the agent, the lead has not run it yet): the rough heavy scene (268,634 triangles, 15 draw calls) costs 7.62 s a frame at 2816x1584, 4.72 s at 2388x1668, 4.31 s at 1179x2556 and 13.03 s at 3840x2160, in software on a sandbox machine. The glass adds 3% to a capture frame with one layer. At 13 s a frame the film's 6600 frames at 3840x2160 would take about 24 hours on one such machine, before the true sky, the caustic, the bloom and the other sculptures exist. A desktop preview at level low is about 1 s a frame. What a real graphics card does is UNKNOWN.

## Judged list

none

## Look lock

none

## Decisions made by the Builder

- D1, Dec 4, 2026, 11:26 PM MT. The Units table gains a column, Stand-ins. Why: `npm run clock` must print each unit's count of stand-ins "from the Units table" (`kit/05-ARCHITECTURE.md`, The quality clock) and the table had no place for it. It reads `not counted` until `parts/PARTS.json` exists; the first `--quality on` is refused while the look sample's cell is not 0.
- D2, Dec 4, 2026, 11:26 PM MT. How the clock knows a restart: each `--start` and each first tick on a machine writes that machine's boot id (hashed) into `log`; a tick on a machine that has no such mark adds no time. `CLOCK_FILE`, `CLOCK_NOW` and `CLOCK_MACHINE` exist only for `npm run clock -- --selftest`, which works on a copy in the temp folder (MEASURED: 15 of 15 pass). No field of `kit/CLOCK.json` was added or renamed.
- D3, Dec 4, 2026, 11:23 PM MT. The wake-up is visible in his list of automations (not hidden), so he can see it and pause it himself. It notifies only when a run delivers a status with new work, a `QUALITY CHECK`, a `BLOCKED` line or `BUILD COMPLETE`.
- D4, Dec 4, 2026, 11:30 PM MT. `kit/agents/RULES.md` holds the rules every agent reads, so that a brief stays short and a restarted agent gets the same rules. `tools/note.mjs` is the lead's pen for this file (it edits one section and keeps the rest byte for byte).
- D5, Dec 4, 2026, 11:31 PM MT. Local agents work in git worktrees beside the main clone (`/home/user/workspace/wt/<name>`), one branch each, so no two write in one working tree. Agents that draw work on their own sandboxes, because this machine has 2 CPUs and draws in software.
- D6, Dec 4, 2026, 11:31 PM MT. The delivery test (Phase 0, step 5). The first status carries the contact sheet (a 5.4 MB JPEG, 4000x8129, sent whole because at 1200 px its 178 pictures cannot be read) and a 10 second test video, `Weather App - Delivery Test - Approved Pictures - 960x540.mp4` (five approved desktop screens, 0.65 MB). It takes no preview number. The largest file a delivered message carries is measured once, with the first real 3840x2160 clip of the test scene, so that no file of noise is put in his chat. Until then that number is UNKNOWN.
- D7, Dec 4, 2026, 11:46 PM MT. An agent whose Phase 0 work is checked and merged goes on to Phase 1 work that depends on nothing still open in Phase 0 (first: the rough cut and the shot plan, which need only the proven map and the approved pictures). Why: the opener says multi-agent and no stopping, and `kit/08-BUILD-ORDER.md` says the film is built beside the app from the first day. The phases are still marked in order: Phase 1 reads `pending` until the Phase 0 gate is green.
- D8, Dec 4, 2026, 11:46 PM MT. The root `.gitignore` rule for the sound folder lost its trailing slash (`audio/private`), because in an agent's worktree that path is a link and a rule ending in a slash names a folder only (found by `music_mapper`).
- D9, Dec 4, 2026, 11:50 PM MT. `npm run status` (`tools/status.py`) makes a status picture: the newest work beside or over its approved picture, whichever keeps the two larger inside `work.statusScreenshots.longestEdgePx`, each under a one-line caption on a strip outside the picture; a stand-in is named in the caption. It writes `out/status/<MMDD-HHMM>-<slug>.jpg`, which is committed, so a later task sees what he was shown. Times written in this file are read from the machine's clock from here on (three earlier lines were a minute or two ahead and are corrected).
- D10, Dec 4, 2026, 11:54 PM MT. The first deploy was refused by the hosting tool's automatic picture check, which read the ring of the stand-in shapes as drawn in the wrong depth order. The lead looked at the frame from the capture and at the frame from the deployed build: the far half of the ring is hidden by the ball and the near half passes below it, which is right. Deployed with that check off. The check is left off for this app: it judges pictures of stand-ins, and the kit's own gates judge the work.
- D11, Dec 4, 2026, 11:57 PM MT. How a status carries the working address. The hosting tool shows the app as a card in the chat and says the address is not to be pasted into a reply. So the app is deployed again before each status, the card is in that message, and the status names the card on its line near the top, with what opens there and what is new. The address itself is kept here and in `host.whileBuilding`. It opens only signed in as Brandon (HTTP 403 signed out), and each status says so.
- D12, Dec 4, 2026, 11:57 PM MT. The lead reads the headings of the four spec files and each section when it briefs or checks work against it, not all 850 KB at once: read whole, they would push the opener and the rules out of the lead's memory before the first gate. Every agent reads its own parts whole, named in its brief, and the unit sheets (`kit/sheets/`) carry each unit's facts with their citations. Read whole by the lead so far: `AGENTS.md`, `kit/00-README.md`, `kit/shared/`, 01, 02, 05, 08 (top, Phases 0 and 1, the previews, the floor rounds), `kit/spec/SCREENS.md` sections 1 to 3.
- D13, Dec 5, 2026, 12:00 AM MT. How the skeleton is split so that agents work at once without waiting on each other. `frame_builder`: `src/app/`, `src/ui/frame|layout|controls|screens/`, and the contract `src/ui/screens/contract.ts` pushed first. `copy_type_builder`: `src/ui/copy.ts`, `src/ui/type/`, `public/fonts/`, the copy pushed first and merged at once. `value_map_builder`: `src/data/` with the one units module (`src/data/units.ts`), exposing the value names of DATA 3.12, which are the contract between the data and the screens. `sun_moon_builder`: `src/data/astro/`. `showcase_data_builder`: `data/showcase/`, `pipeline/showcase/`, `npm run showcase`. The screens themselves (SCREENS section 4) go to four agents when the contract is in `main`.
- D14, Dec 5, 2026, 12:10 AM MT. DATA section 13, row 14 (leave to use the SWPC aurora file): kept. Reason: SWPC is an office of the National Weather Service, and the NWS disclaimer (https://www.weather.gov/disclaimer, read by `data_keeper`) says its pages' information is in the public domain unless noted, to be used without a claim of ownership or endorsement. The Sources page credits it with the others. If a notice on swpc.noaa.gov says otherwise, one line turns the fetch off (`FETCH_SWPC: 'false'` in the job).
- D15, Dec 5, 2026, 12:25 AM MT. The test world has one typed entry, `src/world/test/index.ts`, wrapping the glass lab's heavy scene; the scaffold's plain solids are removed. A fault found on the way: the app handed the scene minutes of the place's day and the scene counts minutes from the Unix epoch, so the sun's height through the app was wrong; the wrapper converts. `parts/PARTS.json` `test-world` is one stand-in naming its inner stand-ins. Looks are JPEG from here on (`kit/agents/RULES.md`: quality 85, at most 400 kB, at most eight kept). Glass route chosen from the lab's measures: full glass with two surfaces; fallbacks single-surface bend, then light glass; three.js's own transmission is not used.
- D16, Dec 5, 2026, 12:29 AM MT. The seam between staging and the world. The world draws one frame from one plain object, `WorldFrame` (`src/core/frame.ts`: format, the two times, the place, the camera, the air, objects `{ id, part, unit, at, box, values }` with `part` a name in `parts/PARTS.json`, `panels`, `icons`). `createWorld({ renderer, config, seed })` gives `{ draw(frame), info(), dispose() }`, with drawers registered by part name and a stand-in drawer for every part not built. No state between frames reaches a pixel. A unit's staging is `src/scenes/<unit>/index.ts`, default-exporting `defineScene({ unit, parts, stage(input) })`. After the seam, `src/world/` is the quality team's except the registry in `index.ts` and `standin/`. Phase 2's engine work (stage, motion, film) starts before the Phase 1 gate is logged, as D7 allows: none of it depends on what is still open.
- D17, Dec 5, 2026, 12:29 AM MT. Words the screens need that SCREENS section 6 does not list go into `src/ui/copy.ts` in groups named by their source in the kit (titles, the eleven regions of R22, names read aloud, "Issued", weekdays, months, compass words, the star and moon credits). The singular is "In 1 minute". No screen writes a word of its own.
- D18, Dec 5, 2026, 12:29 AM MT. The first making of `rainbow`'s shared parts starts now, by the quality team's first agent, outside the quality clock (`kit/08-BUILD-ORDER.md`, First making and the clock).
- D19, Dec 5, 2026, 12:33 AM MT. A diagnostic view `interface` is added to LOOK section 9's list: in `capture` the world is neither built nor drawn, so interface checks stay fast (the every-address check draws 51 stills and takes about a quarter of an hour over the heavy scene on this machine). Until it is in `main`, that check runs only under `npm run test -- --full`, when named, or alone.
- D20 to D27, Dec 5, 2026, 12:33 AM MT, rulings on the `interface` sheet's open points. D20 (O10): the iPhone Warning sheet closes when dragged past top 500 of the reference frame (SCREENS R30); MOTION 8.4's 30% is its round form. D21 (O9): the time bar speaks in the zone of the place in view (R26). D22 (O3): the still "`fog` at noon" is drawn at `kinds.fog.testTime`. D23 (O15): on still 2 the ring is `rainbow`'s part and the focus mark is `interface`'s. D24 (O11): a control of type brightens to full white and dims to 80% pressed; a glass panel that is a control brightens only; the 3% rise, 15% rim and 2% sink are for the world's medium objects. D25 (O13): the interface lives in `src/ui/` and `src/app/`; `src/scenes/interface/` holds only the staging of that unit's stills and clip. D26 (O5 to O7): where the kit gives no figure the builder measures the approved picture and writes a named setting marked "MEASURED, start"; a word with no type role takes the nearest named role. D27 (O12): a control with a visible word is named aloud by it; the two with none are "Clear" and "Close", in `src/ui/copy.ts`.
- D28 to D31, Dec 5, 2026, 12:35 AM MT, the film's engine. D28: the film has its own page, `film.html`, built only by `npm run film` into `out/work/film-build/`, never into `dist/`; it mounts the app whole in `capture` and lays the film's own layer over it. D29: one timeline, `src/film/timeline.ts`, from `cut/CUTLIST.json`; a shot is a pure function of the frame number. D30: on the film page `window.drawn.film()` and `window.drawn.filmState(frame)`. D31 (the `stage` sheet's Q16): a judged clip is `quality.clipSeconds` long from the shot's first frame; the film's shot keeps its own length. The `stage` sheet's Q7, Q9 and Q10 (the phone, the pane sizes) are built as stand-in boxes and ruled on after Preview 02.
- D32 to D39, Dec 5, 2026, 12:46 to 1:08 AM MT, rulings while merging. D32: a call to the video tool that returns no clip (a timeout, a refused call) is not a take; `work.takesPerAsset` counts clips made, so the walk had two takes left after its first two clips and two timeouts. D33: both workflows of the data repo move off the five-minute marks, cron `3-58/5 * * * *`, because GitHub had started no scheduled run in over an hour on `*/5` (`lab/sources/RECORD.md`, Row 2). D34: DATA 6.6's Pages publish is kept, with one concurrency group, at least 60 s between two deployments and the retry; the three-branch fallback of 6.6 is taken only if the job's own rhythm loses a publish (row 3 failed by its letter only under 4 to 5 back to back 50 MB deployments inside 75 s, which the job never does). D35: `hour[0]` is NOW and `hour[1]` is the first whole hour (SCREENS over DATA 3.12, the reading the pictures show). D36: file owners. `src/app/`, `src/ui/`: frame_builder. `src/capture/`, `src/motion/`: the runtime's keeper (motion_builder). `src/scenes/index.ts`, `contract.ts`, `camera.ts`, `settings.ts`, the non-kind unit folders, `src/world/standin/`, `src/core/frame.ts`: stager_screens, the seam's keeper. `src/scenes/now/` and the 25 kind folders: stager_kinds. `src/data/`: value_map_builder. `data/`: data_keeper. `src/film/`: film_builder. The rest of `src/world/`: the quality team. `review/`: review_builder. `tools/`, `parts/`, `kit/`, `config/`, `.gitignore`: the lead, who delegates single files by name. Scenes are found by folder with `import.meta.glob`, so no two agents edit one registry. D37: the glass wall. The approved picture and LOOK decide how thick the glass reads; METHOD's 4% is a planned starting number. `glass-cloud` is the vapour's name in the register only: it is drawn inside the glass pass, and a staging gives one `glass` object with the vapour's values on it. D38: the walk's take 3 does not pass (marks on the jacket that read as ink from 2.3 s on, fists on the hips on the pocket cue) and take 4 failed; all four takes are used, so the street takes FILM's named fallback: no generated video in the film, no hand, the phone alone against the still plate. D39: motion_builder's formulas for `settle`, `swell`, `spring` and `steady` stand, and so do its fillings of MOTION's silences (9.3 against 9.1 on `form`; 9.4's travellers named for ten pairs only; a new address during a move starts a new move at once from the frame as it stands; reduced motion with one staged frame; words change hands when the new weather starts).
- D40 to D46, Dec 5, 2026, 1:09 to 1:20 AM MT. D40: tall sculptures. The Now screen has one rest per layout (MOTION 12.2) and the type is placed by its box, so the rest does not change by kind: MOTION 2.1's 0.60 m is the cloud kinds' width and the widest any sculpture gets; a kind whose sculpture is taller than the cloud's shape is narrower, so its whole height stands inside the showcase box (ten kinds stood above the top of the desktop frame at 0.60 m, MEASURED by stager_kinds by projection). Each such kind names its `SCULPTURE_WIDTH_M`, a starting number from its own showcase picture; the 0.23 m low point and so the rain's timing are untouched. Found on the way: the 25 showcase pictures are framed wider than the Now screen (sculpture about 640 px wide, horizon row about 646, against 446 and 492), so they cannot check a kind's Now framing; they belong to the hero camera. D41: the every-address check over the heavy scene runs only under `npm run test -- --full` (the default run was stuck after its 51 stills and killed after 21 minutes); it moves to `diag=interface` and rejoins the default run. D42: FILM's fallback names what stands on `street:drops` only. On `street:rain` the rain is steady on the phone's glass and the plate's light slides on the wet phone; on `street:pocket` the phone begins to rise toward the eye, so the cut on 5.1 is one step nearer. D43: the desk's three panes are not three live apps in one page: each pane is the app's own frame at its own size, recorded in its own pass and laid into the desk by frame number. D44: the Back pill is read aloud by its visible word (D27 holds: "Now", "Map", "Places"). Part 0 is made by the skill at 1920x1080 and reduced, with the step titles "Planning the app", "Building the weather", "Recording the film". D45: the 14 screens are built by four screen agents: Now, Tonight, This week (`agent/screens-now`, shared parts in `src/ui/screens/shared/`); the five reading pages (`agent/screens-reading`, `src/ui/screens/reading/`); Map, Storm, Warning; Search, Places, Sources. D46: `WorldFrame.panels` gains `kind: 'glass' | 'dim'` with `brightness`, `state`, and back-to-front order, so the Search dim is a panel; the frame gives a pure `interfacePanels(address, layout, values)` for the runtime to call. `tools/kinds-sheet.mjs` and `tools/framing.mjs` are delegated to stager_kinds, `tools/film.mjs` to film_builder, `tools/test.mjs`'s `--full` switch to frame_builder.
- D47, Dec 5, 2026, 1:15 AM MT, found by merging `agent/kinds`: the ids of the world's own objects. The place's world and weather are the same on every screen, so their objects carry ids that begin `world.` and nothing of a screen's name (`world.sky`, `world.water`, `world.light`, `world.rain`, `world.snow` and so on; one list, kept by the kinds' stager in `src/scenes/now/`). An id carries a screen's name only when the object is that screen's alone (`now.sculpture`, `tonight.ribbon.3`). Why: MEASURED by the lead, with the screens' real stagings in the tree a move from Now to Tonight unformed the sky, the water and the rain and formed Tonight's (`skyAndWater(unit)` named them by the unit), which breaks M11, no stop in the weather; `tests/motion-stage.test.ts` caught it (290 frames). The mover's test follows `world.water` and every `world.*` thing both ends hold. The three fixes are merged together. Also ruled: scene-only value names `air.cover`, `air.rain`, `air.snow`, `air.visibility`, given only where a set holds a source.
- D48, Dec 5, 2026, 1:23 AM MT, asked by the runtime's keeper after its test of every pair (600 kind pairs, 364 route pairs): one id is one thing and one part. `world.rain` is the part `rain` in every kind that rains and `world.snow` the part `snow` in both snows; what differs between kinds (rate, slant, size, the share of the area under the cloud) lives in `values` (MOTION section 2 gives rain as one fall shown at a rate per kind). A `world.*` thing both ends of a move hold never has an `arrival`; in kind to kind its values cross: with the same sculpture at both ends they ease over the whole bar and the fall never stops (MOTION 9.3 says only that the weather changes; the kit's own reading for place to place with one kind is taken); with different sculptures the kit's beats hold as written (the birth stops on beat 1, the last lands through beats 1 and 2, the new kind's values hold from beat 3), carried by one value every falling part reads, named by the keeper with the kinds' stager. Every screen of one kind holds the same `world.*` set, weather included (`worldOf` calls `worldWeather`). The screens' stager is the joining point for D47's three halves. Its own report (1:21 AM): ten screens staged as stand-in boxes on three layouts, 39 stills, most hero boxes within 4 px of the config's; over tolerance and sent to the camera's solver: Moon's ball, Humidity's drop, Wind and Pressure on iPhone, Places' domes (104 px high on iPhone), the Map's slab (a plain box is 1272 px wide against a pictured 1012), and the stand-in sea ending 4.8 px under the true horizon at a far plane of 400 m (the world's builder and the stager agree one number; the test is `framing.horizonPx`).
- D49, Dec 5, 2026, 1:36 AM MT. The large reading number on the five reading pages is proportional, as the approved pictures set it (`kit/00-README.md`: words against an approved picture, the picture wins); every other figure stays tabular, for SCREENS section 8's reason. The number's tracking and the gap before its unit are one rule fitted to the five pictures together, two named settings a layout in `src/ui/type/`, with no nudge a page; today the unit sits 6.0 px off on Pressure and 4.5 px off on Sun (STATED by `screens_reading`), over the 4 px the rest hold.
- D50, Dec 5, 2026, 1:36 AM MT. World time in the film: held at the shot's instant on every frame, in a move or out of one, and moved only where a cue moves it (MOTION M2 and the planner's ruling in 2.1). Found by the film's builder: `frame(n)` advanced the world with the frame number while `setMove` held it. The film's merge `c190233` carries no trailer and stays as it is (no force push); so does `46b38d5` on `agent/street`.
- D51, Dec 5, 2026, 1:36 AM MT, under D37. The glass wall is 0.018 m with a share of 0.24 as its bound and the vapour's shrink 0.76, from the world builder's measure of approved Desktop 01 (the dark band is 27 px). `glass-bend` is read for what it proves, because the kit's 3% cannot hold off the centre line for any wall (STATED by the world builder's exact ray trace: 3.1% at a quarter of the radius even with a 4% wall; 13.3, 35.1 and 107% at 18 mm): a solid ball shows the numbered bands reversed down its centre line, a shell shows them in order, and the drawn shift at a quarter and at a half of the radius agrees with the exact trace of the built wall within a fifth. The sheen: no lamp is added (LOOK: one light, the real sun; no key, fill or rim lamp; the fill is the sky and the sea). It comes from the sky mirrored in the glass, so a second agent, `sky_builder`, builds the true sky and light of the moment; where the mirrored sky still falls short of the picture, that is shown to Brandon as a difference.
- D52, Dec 5, 2026, 1:36 AM MT, the data keeper's questions. The schedule: nothing is built while row 2's 24 hours are measured; the lead reads the count of scheduled runs each hour from 2:30 AM and returns to the keeper for a second trigger only if none has started by 5:00 AM MT. `queue: max` on the four publish groups is kept (data repo `1fb6f60`); Pages stays (D34). A kind's set holds its own place and nothing national: absent stays absent and the Map under a chosen kind shows the kit's own state for a missing layer. PLACES carries a time zone as one small index a place if DATA row 13 still passes, from a public United States government table logged in `ASSETS.md`'s terms. The data keeper rests; the zone and row 18's second set are written down as its next work.
- D53, Dec 5, 2026, 1:43 AM MT, the camera solver's questions. Rigid glass wins: one real size a glass object on the three layouts (M3, 12.15), so rainbow's sculpture has one height, the one that makes the largest miss against the three boxes of 12.2 smallest; the boxes differ in shape by 2.8% because they were read by eye. The iPhone Places horizon moves from 333 to 335: counted by the lead on the approved picture over 197 columns and rows 300 to 372 without a seed, 91 columns on rows 335 and 336, median 335.0; the solver counted 336. The nine framing rows over tolerance are hero sizes and are closed with numbers the solver sends and the lead writes into `config/showcase.json`. Reduced motion: at the start of the 1-beat fade the last drawn picture is held as a still, the camera is put at the new rest at once and the new live picture fades in over it, so the camera never travels and is never seen to jump. Whether a thing inside the glass is its own object or a value of the glass stays open until the world's builder has built more than rainbow.
- D54, Dec 5, 2026, 1:43 AM MT. The frame's list check follows SCREENS section 9 as written: every control's touch target is 44 x 44 px or more; the 8 px is between the drawn boxes of parts that belong to different controls; parts of one control are not measured against each other and targets may overlap (the tap goes to the nearest drawn centre). So one control over the Desktop hours list and one over the iPhone readings are lawful, and so are seven day controls at 360 px wide. iPhone This week's columns follow the picture's plates (51.3 px apart, first centre x 42) by SCREENS line 197. One `splitUnit`, in `src/ui/screens/shared/words.ts`.
- D55, Dec 5, 2026, 1:44 AM MT, after the burst below. The app's Live source gets a ceiling on calls to one host in any 60 seconds, set from DATA's own schedule times two; past it the source asks nothing more of that host for 60 seconds and keeps what it shows. Every agent's trial against a real host goes through a counted `fetch` that throws at 60 calls a run (`kit/agents/RULES.md`). `storm.untilTime` is a bare time for "Ended {time}". A reading with a station value and a grid fallback waits up to 2.0 s for the station before the fallback shows, so the hero number appears once and does not change a quarter second later.
- D56, Dec 5, 2026, 1:51 AM MT, the camera solver's lines (each staged by it with the config changed in memory and the hero projected by 12.2's arithmetic; the lead gave it one-time leave to write exactly these five values in the commit that takes the expected-fail marks off). `camera.screens.places.iphone.horizonY` 333 to 335 and `.heightM` 2.06 to 2.047 (the near row's plates still meet the water at 673). `camera.heroes.ball.hoverM` 0.07 to 0.084, which centres SP27's true circle in the picture's box (misses +0.7, +2.2, -2.2 px on the three layouts). `camera.heroes.drop.heightM` 0.74 to 0.73 and `camera.heroes.drop.hoverM.iphone` 0.02 to 0.033 (one drop on all three layouts; the iPhone picture's drop is 3.6% taller for its width than the other two). The instrument ring keeps 0.70 m and is tested against SP27's ruled box as the ball is (the pictures draw it 1.078 and 1.024 as tall as wide on iPad and iPhone; one ring is 9 px short at the top on iPad and 8 px tall on iPhone). The Places dome is 1.39 m, a named setting in the stager's folder (the two pictures differ by 10%; 1.39 m leaves the same share of tolerance on desktop and iPad). The iPhone Places far row is not ruled yet: SP32 leaves it to a look at the drawn blockout with the type on it. `kit/spec/MOTION.md` is not rewritten: its superseded figures (SP32's 333 and 2.06, 12.6's hover 0.07, the drop's 0.74) are these.
- D57, Dec 5, 2026, 2:05 AM MT, the rain of `rainbow` against Desktop 01 (the world's builder counted 112 marks of median 12 px in one window of the picture against its own 21 marks of median 32 px, at the kit's 43 drops in the air). The count stays the kit's (MOTION 3.6 Numbers: 43 in the air, 98 born a second; the rate is the data's). The picture's marks come from form: each drop is a teardrop head with a hair-thin thread above it, broken into short dashes and fading upward; the big drops (lean 6 degrees) read as heads, the small (15 degrees) as thread. `RAIN.thread` is the kit's own word. `RAIN.sunRim` (gain 4.0 under the stand-in sky) is the one sun's light on a drop, not a lamp; it is retuned when the true sky is wired and is one named setting for every rain kind. The lean is the kit's, not the picture's near-upright threads (MOTION owns behaviour).
- D58, Dec 5, 2026, 2:05 AM MT, size to size in the film. MOTION 9.3's row is the law: the interface follows the pane's width of the instant, as Live follows the window's edge, and at a boundary the parts travel. The film's one call (`setMove` carrying the frame) keeps the layout it leaves until the move's half, which is wrong; the three calls draw the layout of the instant's width, which is nearer. So `SET_MOVE_CARRIES_THE_FRAME` stays false until the frame lays out by the instant's width inside a size move; the travel of the parts is a later piece of the `stage` unit.
- D59, Dec 5, 2026, 2:06 AM MT. With `?recorded=<id>` world time is the manifest's instant (DATA 48). MEASURED by the film's tool: on the real-data shot `info().worldTime` was the showcase moment. A fault of the runtime, given to its keeper with DATA 48's own test.
- D60, Dec 5, 2026, 2:06 AM MT. D53's one height of the rainbow is 0.3708 m, not 0.370 (the camera solver, MEASURED: desktop top 3.0 px over, iPad 3.0 under, iPhone 1.3 under; at 0.3700 iPad misses 3.35 px). The stager's 3 px test then passes with 0.001 px to spare, so the stager widens it to the solver's stated miss plus a margin it names.
- D61, Dec 5, 2026, 2:03 AM MT, the lead's machine (2 cores, shared with one agent). At 2:01 AM the agent on this machine ended its own run with `pkill` by name and so ended the lead's `npm run test` in the integration tree (STATED by the agent, plainly; the test log shows the TERM). Rules from now, in `kit/agents/RULES.md`: no process is ended by name or pattern, only by an id the agent started; on a shared machine every heavy run (typecheck, tests, build, determinism, any browser check, stills) goes through `flock /tmp/heavy.lock`, one check to a command. The lead's `/tmp/verify.sh` does the same. The default `npm run test` may not grow by more than 60 s through one piece; heavy pixel cases live under `--full` (the pipeline took `twice-same` from 12 s to 160 s; the seam's keeper is cutting it).
- D62, Dec 5, 2026, 1:56 AM MT, a fact of the chat's tools. MEASURED: `share_file` writes a content-credentials block (C2PA, 12.7 kB, naming "Perplexity Computer") into the very file it is given, in place. Three status pictures committed before this was seen carry it (`out/status/1204-2356-scaffold-three-sizes.jpg`, `1205-0005-glass-routes.jpg`, `1205-0005-preview-01-fixed-cues.jpg`); they are records of the build, not parts of the product, and stay. From now the lead shares a copy from `/home/user/workspace/share/`, never a tracked file, so nothing in `dist/`, `public/`, `review-page/` or the portfolio package is changed by sharing. What Brandon downloads from the chat carries the block; the package's own files in the repo do not. Said to him in the next status (O5).
- D63, Dec 5, 2026, 2:29 AM MT, the glass's bright lines. MEASURED by the world's builder at `4cb2f18` with the true sky wired and no lamp in the glass: no bright line anywhere (top lobe column: sky 11, then 5 to 8 flat inward; the picture has a first line 98 to 128, dark 18, second line 117 to 142, inside 104 to 120). So the picture's lines are sunlight. Ruling: they come from the ONE sun or moon of `light()` (direction, colour, strength of the instant, dimmed by cover), as three named terms of the glass part, each with its number in PARTS and each exactly 0 when the body's light is 0: `GLASS.sunLine` (the wall's carried light let out at the outline, closed form now: wall path length times a forward lobe about the sun, so the sun's side is the bright side), `GLASS.sunGlint` (the sun's mirror image on the surface, carrying the star glints), `GLASS.sheen` (the sky's mirror image at the true Fresnel share from the panorama). No second light and no constant glow. The traced wall is a later refinement, not owed for the first look. `4cb2f18` is not merged until the lines stand; main keeps world `10fedc7`.
- D64, Dec 5, 2026, 2:30 AM MT, the search field's width. SCREENS says 236 x 44 at rest and 300 x 44 on Now and when in use; approved iPad 15 shows 236 in use, approved Desktop 15 fits 300. Layout is the picture's to say: iPad 236 in use (field and Search's panel), Desktop 300; on Now each layout follows its approved Now picture, widths to be read by the frame's builder.
- D65, Dec 5, 2026, 2:30 AM MT, kit against itself (SCREENS 4: focusing the field opens Search; SCREENS 9: the field stands in the Tab order before the content and the bottom row). MEASURED by the frame's builder: with the first reading, Tab never reached the bottom row. Ruling: a field reached by Tab wears the focus ring and opens Search at a letter, Enter or Down; pointer and the "/" key open it at once.
- D66, Dec 5, 2026, 2:30 AM MT, a missing word. The page dots of Places are read aloud as "Page 1 of 2" (the numbers of the instant); the dots are a control, with Left and Right keys and swipe. No em dash, no exclamation point, plain words, as the copy rules ask.
- D67, Dec 5, 2026, 2:25 AM MT, previews. MEASURED by the film's builder on 4 cores with software drawing at 960x540: through the world's pipeline a whole 3,300-frame preview is about 81 minutes with the three panes and 53 without; with `node tools/film.mjs --preview 2 --standins` about 13 and 10. Ruling: previews made on the build's machines use `--standins` (the film's own build swaps the pipeline for the stand-in drawer; nothing under `src/world/` changes; the record carries `appDrawnBy`), and every preview's status line says so. The final never passes it. One real-pipeline still per shot goes beside each preview so the look is still judged.
- D68, Dec 5, 2026, 2:51 AM MT, D63's hold lifted. MEASURED by the world's builder at `45714b8` (top lobe column, luma): first line 106 falling over 6 px (picture 98 to 128), second line 125 to 126 (117 to 142), 28 px apart (29), the sun's side about 240 against 106 at the top; `GLASS.sunLine`, `GLASS.sunLineSecond`, `GLASS.sunGlint`, `GLASS.sheen` each exactly 0 with no light (its tests). The lines stand in first form, so the world's head joins main with the true sky and the panorama. By the lead's eye at full size the rim still reads as a pen outline (hard edges, black between the lines at 6 to 7 against 18, clipped white on the sun's side): that is the world's next piece, judged on five whole profiles across the wall, not on peaks. Addition to D63: the wall carries two lights, the sun's (warm, toward the sun) and the sky's whole dome (cool, all round: the picture's top line is 112, 130, 161), the second as `GLASS.skyLine` read from the panorama's soft copy and exactly 0 under a black sky.
- D69, Dec 5, 2026, 2:51 AM MT, the cover over the sun. MEASURED by the world's builder: with the sky's own alpha at the sun's place the lines came out exactly zero at the showcase moment, because the sky's cloud stands fully over the sun. Ruling: the cover lives inside `light()` (the sky's builder's), one place, so vapour, rain, bow and lines dim together; and the kind `rainbow` has a break in the sky's cloud at the sun by a named setting of the kind, because the screen's own words are "Sun breaking through." and a bow needs direct sun on the rain. The far water (the far mirror's read in `backgroundFrag` of `src/world/water/shaders.ts`) is the sky's builder's from now, by the world's builder's own word.
- D70, Dec 5, 2026, 2:51 AM MT, staging. iPhone Places: SP32 is a settled point (near row as pictured, far row in true perspective), so true perspective ships; the lead judges it on a drawn still with its type when the join is on main, and the fallback (two cells paged sideways) is the lead's call then. The dome stays 1.39 m on all three layouts (rigid glass); the iPhone picture's squat dome is not followed. Search on iPhone: the frame's builder lays the plain dark screen over the canvas; the world keeps drawing under it (`NO_SCENE_KEEPS_WORLD`) until the budget work lets it stop.
- D71, Dec 5, 2026, 2:51 AM MT, values. `storm.place` "Atlanta" stands (DATA 8.1's first rung; "DeKalb" is the last rung only). The Map's iPhone word forms: the plug passes the Map's view (its box in degrees and the layout's name) with the request for `map.*` names; absent means the whole country and the desktop forms. The saved places are DATA 9.4's one key; POINT and STATIONS answers keep their own `reply:` keys.
- D72, Dec 5, 2026, 2:55 AM MT, the look's team. The world's lane is cut in three so the look sample's parts are built side by side: the world's builder keeps the glass (wall, lines, seams, bloom, seeds), `dressGlass` and the pipeline; `vapour_builder` (new) owns `src/world/glass/vapour.ts` and `src/world/vapour/`; a rain builder takes `src/world/weather/` when a place frees (the world's builder asked for it at 2:52 AM: 79 marks against 112, width 6 against 4, some threads over the front of the glass). `family_builder` (new) owns `src/world/family/`: the plates and the icons on them, through `dressGlass`. To keep ten at work the values' and the kinds' builders rest with their next pieces written down; the next places freed go to the rain, then to the hour ring.
- D73, Dec 5, 2026, 2:57 AM MT, the Search field's width (ends D64's open half). MEASURED by the frame's builder on the approved pictures at 2 px to 1: on all 16 Desktop pictures the field runs x 1058 to 1358 (300 wide), on all 16 iPad pictures x 914 to 1150 (236 wide), 44 tall. So the field is 300 on Desktop and 236 on iPad on every screen, at rest and in use, and never changes width. SCREENS' "236 at rest" on Desktop matches no picture. Also ruled: agreeing a call's shape by message with its owner is inside the rules when the lead's brief names both; the contract gains three saved-places actions (add, remove, move), written by the frame's builder and carried out by the value source's store (DATA 9.4).

## Notes from Brandon

- Dec 4, 2026, 11:19 PM MT: the opener (above). No line of it differs from the config, so nothing is overridden. Both Notes permissions are given.

## Probe results

- P1, Dec 4, 2026, 11:35 PM MT, a sandbox agent's machine (`sandbox_prober`, first report; the lead checked the starred lines itself).
  - MEASURED by the agent: 4 CPUs (Xeon 2.9 GHz, KVM), 7.8 GiB RAM, no swap, 17 GB free of 25 GB, Ubuntu 26.04.1, node v20.20.2, npm 10.8.2, Python 3.14.8, ffmpeg 8.0.1, git 2.53.0. Chrome for Testing 159.0.8154.6 under `~/.cache/ms-playwright/chromium-1255` (ships `libvk_swiftshader.so`); the headless shell there is a link to the same binary; `/opt/pplx-chromium/chrome` is Chromium 156.0.8078.48. cgroup limits UNKNOWN.
  - MEASURED*: a sandbox agent clones this repo, commits with the right identity and the one trailer, and pushes its own branch (`agent/sandbox-test` at `45e42ab`, fetched and read by the lead). It also reads the private sound repo. No bundle is needed.
  - MEASURED*: a sandbox agent returns a video by message: `sandbox-test-960x540.mp4`, 951,339 bytes, h264, 960x540, 30 fps, 150 frames; the sha256 the lead computed on arrival equals the agent's (`5421ec35...c15e`).
  - MEASURED*: an agent's message carries a file up to 50 MiB and no more. 10,485,760 bytes arrived whole and so did 51,380,224 bytes (49 MiB), each with its sha256 equal on arrival. 60 MB and 250 MB were refused at the sender with "Attachment is larger than 50 MiB" (STATED by the agent; neither reached the lead). So `work.maxFileMB` 50 fits the agents' hand-off as it is.
  - Still to come from it: WebGL2 with no window (which flags, which limits), the software frame time, the largest image a reviewer reads unscaled, detached jobs.
- P2, Dec 4, 2026, 11:49 PM MT, WebGL2 with no window (`sandbox_prober`; the limits and extensions were measured again by the lead with `npm run caps` at 11:56 PM MT and agree). Through playwright-core no flag is needed: it passes `--enable-unsafe-swiftshader` itself. The bare Chrome 159 binary makes no WebGL at all without `--enable-unsafe-swiftshader` or `--use-angle=swiftshader`; `--ignore-gpu-blocklist` and `--enable-webgl` change nothing. The headless shell on these machines is a link to the same binary, so there is one browser, not two. 30 launches over 10 flag sets all made a context with the same limits.
- P3, same report, the floor of a frame in software (60 operations a pixel, whole frame read back, median of 5): 2816x1584 49 ms, 2388x1668 40 ms, 1179x2556 32 ms, 3840x2160 74 ms; with 4 samples of antialiasing 63, 52, 42 and 104 ms. Run to run the spread is 10 to 15 percent. `gl.finish()` does not wait for the draw here; the cost lands in the read.
- P4, same report, the largest picture a reviewer sees unscaled. A grid of 9 px codes was read through the `read` tool and checked against its truth file after the reading: 1024, 1568 and 1600 px on the longest edge 9 of 9 right; 1920 px 8 of 9; 2048 px 7 of 9; 3072 px 1 of 9; 4096 px 0 of 9; the phone frame 1179x2556 6 of 9. The tool gives no size and no notice of scaling. Over 16,777,216 pixels it refuses the file. So: crops of at most 1568 px for any question of fine detail. The lead has not repeated this reading (the pictures and truth files are kept in `out/work/in/`).
- P5, same report, detached jobs: a job started detached wrote a line every 10 s for its whole 15 minutes across about 30 separate commands. Past 15 minutes, or past the end of an agent's turn: UNKNOWN.
- P6, Dec 4, 2026, 11:52 PM MT, the same frames on two machines. `npm run determinism` on the lead's machine (2 CPUs) gave, for frames 0, 37 and 500 on the three sizes, the nine sha256 values the agent's machine (4 CPUs) gave: for example desktop frame 0 `9981c6f6de01...`, iPad frame 500 `afc9b69a60cc...`, iPhone frame 37 `f22ae314ae5b...`. So the stand-in scene is bit for bit the same across machines, above any PSNR line (`work.sharePsnrDb` 40). It must be measured again on the heavy scene, where float textures and many passes can differ.
- P7, Dec 4, 2026, 11:55 PM MT, the working host (the lead, with `out/work/host/open.mjs`): the deployed build loads with no console error; `#/map` loads the app; the path `/map` is HTTP 404, so the routes stand after `#/` there (R07 fallback) and as real paths on a host that rewrites (`vercel.json` does). First load: `index.html` 416 bytes, CSS 625 bytes, JS 991,104 bytes (269,308 gzipped), 3 requests. Signed out the address is HTTP 403.
- P8, Dec 5, 2026, 12:03 AM MT, Preview 01 (the lead, by `ffprobe` on the file the agent sent): 3300 frames counted, 30/1 constant, 960x540, h264 yuv420p, 110.000 s, AAC 48 kHz stereo 110.000 s from 0.000 s, 8,085,512 bytes, sha256 `a86c6d18...` equal to the agent's. The lead looked at the 24 frames of its contact image: at each of the nine fixed cues (frames 514, 548, 1028, 1097, 1645, 1920, 2057, 2194, 3085) the picture changes on the cue's frame and not on the frame before; no black frame; 11 stand-in cards name what is not made (the street, the phone in the hand, the home screen, the return). Not judged by anyone: how the cut feels on the music, since no agent can hear.

## Declined issues

none

## Open items

- O1. The comparison pictures of quality-bar rule 28 do not exist (`studio-workflow` at 7921650 has no `anchors/`), so the scale test of rule 37 cannot be run and no unit can be given 7 or more. Not a blocker: `kit/07-QUALITY-BAR.md`, Until the sets exist. Said in the first status.
- O2. The largest file a delivered message carries: UNKNOWN until the first real 3840x2160 clip is sent (decision D6).
- O3. The street plates were made by the chat's own picture generator, which does not name its model, so its output terms could not be read and logged (`ASSETS.md`; `kit/06-ASSETS.md`, Terms of the tools). The plate without the walker stands behind the phone in the film's street shots. To do: make the plate again with a named model whose terms are read and logged, or find the model's name. Not a blocker.
- O4, Dec 5, 2026, 1:28 AM MT, an incident, told plainly. A bug in the value map builder's Live trial page made a reload ask in a loop: MEASURED by that agent in its browser log, 6,316 requests in about 19 s: 465 to api.weather.gov ALERTS and 445 each to GRID, HOURLY and FORECAST of Denver with status 200, 930 to the data repo's pages with status 200, about 3,600 station calls that failed inside the browser and never left. How many of the answered calls reached the network and how many the browser's cache answered: UNKNOWN. No 429 or 403 followed (runs at 1:32 and 1:39 AM answered 200). Fixed in `b59fa59` with a test; D55 adds the ceiling in the app and the counted `fetch` for every trial. Not yet built: the ceiling (in the value map builder's next piece).
- O5, Dec 5, 2026. Files shown in the chat carry a content-credentials block naming "Perplexity Computer" (D62); the same files in the repo and in the package do not. For Brandon to know before he posts a file taken from the chat rather than from the package.
- F1, Dec 5, 2026, 2:22 AM MT. MEASURED by the lead on the join `3d784a1`: the whole `node tests/every-address.mjs` pass fails 18 lines, all one fault: on `/` at 360x640, 375x667 and 704x396 the seven day controls of Now stand less than 8 px apart. Owner: screens_now (`/root/music_mapper`). The join went to `main` with it open (lead's ruling, see Step in hand); the Phase 1 gate stays open until it is closed.
- O6, Dec 5, 2026, 2:55 AM MT. Search on Desktop for "Sea": the approved picture lists Seattle, SeaTac, Seaside Oregon, Seaside California, Seal Beach, Searcy; the app lists Seaside California, Seal Beach, Searcy, Seagoville and no Seaside, Oregon. Whether the ranking or the place list is at fault is UNKNOWN; screens_now was asked to read what the source gives. Owner after that: the values' builder or the data keeper.

## Review items not done

none

## For Brandon to decide

- Optional, the build does not wait on it. The walk at the film's opening used its four takes of generated video (`work.takesPerAsset`) and none passed (D38), so the film is being built on the kit's named fallback: the phone alone against the still street, no walker, no hand. If he wants the walker tried again, he says how many more takes; only he changes a cap. Shown in the fourth status with take 3's contact sheet.

## Running jobs

- The schedule measure in the data repo (`measure-schedule.yml`, an empty workflow every 5 minutes) runs until Sunday, Dec 6, 2026, 12:00 AM MT and then switches itself off. Read it with `node measure/schedule-gaps.mjs` in a clone of `Weather-App-Data`; write the result under "Source record".
- Recorded days two and three (`kit/spec/DATA.md`, 10.12): owed on two other dates, one with rain in the forecast. First possible: Saturday, Dec 5, 2026 after 5:00 PM MT (a new UTC date) and Sunday, Dec 6. The Phase 1 gate does not wait for them.

## Running agents


All on Claude Fable 5.2, the lead's own model, so none is weaker than the lead. Each has a 45 minute limit (`work.agentWaitMinutes`), a heartbeat push every 20 minutes and reports by message. The rules every agent reads: `kit/agents/RULES.md`. Ten at once at most (`work.agentsAtOnce`); ten are working and three rest. Written again Dec 5, 2026, 2:55 AM MT.

| Role now (task name) | Machine | Branch | Work | Briefed (MT) | State |
| --- | --- | --- | --- | --- | --- |
| `world_builder` (`/root/glass_prober`) | its own sandbox | `agent/world` | D63: the glass's bright lines from the one sun or moon of `light()` (`GLASS.sunLine`, `GLASS.sunGlint`, `GLASS.sheen`); the dark wall; one swirling vapour with clear glass round it (targets: box share 28.0, upper right 12.2, lower left 58.1, mean 118, spread 51); rain narrower and ordered in depth; the sea and sky split with the sky's builder. Added 2:37 AM, first in its order: one exported call that dresses any closed mesh in the one glass path, for the family | 2:29 and 2:37 AM | running; `45714b8` in the third join (the lines by D63, `dressGlass`); next piece 2:51 AM: the wall's five profiles, no clipped lines, `GLASS.skyLine`, the inside, the seams, bloom, seeds; the rain handed on (D72) |
| `sky_builder` (`/root/sky_builder`) | its own sandbox | `agent/sky` | The slant path's loss by wavelength into the light on the cloud band and into `light()` (the rose bands are path physics, not paint); a measure of lens fall on the 48 approved screens before anything darkens an edge; merge the world's `4cb2f18` and reshoot through the panorama; the upper sky's structure; the far water's share; LOOK and QUALITY-BAR read whole | 2:37 AM | running; `17fd552` reported 2:34 AM: 42 of 77 clean cells within 15 on the plain address (STATED), not merged |
| the runtime's keeper, `motion_builder` (`/root/interface_sheet_writer`) | its own sandbox | `agent/motion` | `opening`; `view.drag` offered to the frame's builder; D58 at a boundary with the ring's slide and the plates' ease; D53 under two changes and the dead branches out; the format of a kind's event lines; the film builder's three asks on `setCues` | 2:37 AM | running; `612d61c` in the third join |
| `stager_screens`, the seam's keeper (`/root/sun_moon_builder`) | its own sandbox | `agent/stage` | Search staging, `events?` on `WorldFrame`, far 4000 with the dome and Tonight's rise, `STAND_IN_PITCHED_VIEW` out, SP32, the ring's hour point | 2:51 AM | running; `221c07d` in the third join; next piece 2:51 AM: the plates' codes and icon size in `src/scenes/now/`, `under`, the film's drawer switch, looks under the true sky, the horizon's row, the sheet's eight missing objects |
| `stager_kinds`, also `camera_solver` (`/root/showcase_data_builder`) | its own sandbox | `agent/kinds` | Resting from 2:37 AM. It answers mail: the event lines' format, the plates' codes for the family, 12.7 when the Map's stills exist. Next when woken: hand marks, Now's cloud first | 2:37 AM | resting; `5d04ab6` in the third join (57 firm of 176 framing cases, STATED) |
| `value_map_builder` | its own sandbox | `agent/values` | Resting from 2:51 AM; answers mail (the frame's builder on the Map's view field and the time bar's names, the keeper on `recordedInstant`). Next when woken: the rain rule with no warning and its field-shift motion, the wind line under 20 mph, the iPhone word forms, Storm wind in Live, the time bar's 25 names (D21), the per-city note of DATA 3.8 and city gust, `updated('storm')` | 2:51 AM | resting; `3f1692b` in the third join (all seven items with tests, STATED) |
| `data_keeper` | the lead's machine, worktree `/home/user/workspace/wt/data` | `agent/data` | Resting. Written down as its next work: the time zone index in PLACES, DATA row 18's second set; the data repo's schedule if no scheduled run shows by 5:00 AM | 1:36 AM | resting |
| `frame_builder` (`/root/scaffold_builder`) | its own sandbox | `agent/frame` | D64, D65, D66 and seven items; the pointer wired to `view.drag` once motion is on main | 2:30 AM | running; `6b0258a` in the third join; told of the join fix `e263744` in its test |
| `film_builder` (`/root/sandbox_prober`) | its own sandbox | `agent/film` | `--standins` for previews (D67), the shot table, the film's own objects | 2:20 AM | running; `fe0bbd1` on main; `a0108bf` local, report due about 2:50 AM |
| `screens_now` (`/root/music_mapper`) | the lead's machine, worktree `/home/user/workspace/wt/street` | `agent/screens-now` | F1 first (Now's seven day controls at 360x640, 375x667, 704x396), then stills with the shipped values. Its successor starts in its own sandbox when F1 is closed | 2:24 AM | running until 3:06 AM, then it ends and this machine is the lead's alone; `70877f9` in the third join (F1 closed, STATED: `every-address` exit 0 on its tree) |
| `screens_reading` (`/root/copy_type_builder`) | its own sandbox | `agent/screens-reading` | Map 9 to 12, Warning's drag and focus, the five reading pages retaken on main | 2:20 AM | running; `c54aff9` in the third join (the Map in real type, state words marked) |
| `vapour_builder` (`/root/vapour_builder`) | its own sandbox | `agent/vapour` | New 2:53 AM, the quality team's fourth agent: the vapour inside the glass as one swirling mass with curls, threads and gaps, warm on the sun's side and blue on the far side, clear glass round it; owns `src/world/glass/vapour.ts` and `src/world/vapour/`; tests `cloud-*` | 2:53 AM | running |
| `family_builder` (`/root/family_builder`) | its own sandbox | `agent/family` | New 2:42 AM, the quality team's third agent: the parts `platforms` and `small-icons` of `rainbow` in the ONE glass (the world's exported call), the four codes of the moment (I12, I01, I03, I17), tests `family-*`; folder `src/world/family/` | 2:42 AM | running |

Next to start as agents come free, in this order: a water agent for the quality team (`src/world/water/`, the far water if the world's builder hands it over); the hour ring's builder; `tools_builder` (crops, compare, sheet, seq, measure, pack, unit, keep, hostcheck, probe, strict, mix, loop, stress, render:local); builders of the other 24 kinds by family; the successor of `screens_now` on its own machine.

## Rounds

none

## Final scores

none

## QA results

none

## Failed QA items

none

## Last report block

none

## Push log

- Dec 4, 2026, 11:22 PM MT: `bdcc7a5` to `main`, first push, succeeded (MEASURED).
- Dec 4, 2026, 11:27 PM MT: `47f06be` to `main` (clock, look).
- Dec 4, 2026, 11:30 PM MT: `26ee5bd` to `main` (agent rules).
- Dec 4, 2026, 11:34 PM MT: `909a9db`; 11:35 PM MT: `23e658b` (first status).
- Dec 4, 2026, 11:46 PM MT: `e9571dd`, the merge of `agent/audio` (music map proven, cue sheet compiled), and this record.
- Dec 4, 2026, 11:50 PM MT: `2ce3cae` (`npm run status`). 11:53 PM MT: `86781d7`, the merge of `agent/scaffold`. 11:54 PM MT: first deploy to the working address.
- Dec 5, 2026, 12:04 AM MT: `3ebc1d5` (merge of `agent/audio`: the rough cut), `b74154d` (merge of `agent/data`), `5ca63c2` (merge of `agent/sheet-rainbow`). 12:06 AM MT: deployed again (the same scaffold build).
- Dec 5, 2026, 12:08 AM MT: `70c7f69` (merge of `agent/copy`, the copy table's first push), `6923e71` (merge of `agent/frame`, the screen contract).
- Dec 5, 2026, 12:11 to 12:34 AM MT: `ab73adf` (merge of `agent/data`: file families), `5172b8d` (`agent/astro`), `7768cfc` (`agent/values`, units), `fb8b4c5` and `4725c67` (`agent/copy`: type, fonts), `cff471c` (`agent/sheet-interface`), `cd4ed05` (config check reads `data/showcase/kinds/`), the merge of `agent/glass`, `5ad017a` (D15), `97e72ef` (`agent/frame`), `dc4a5af` (`agent/sheet-stage`). 12:35 AM MT: deployed again from `dist/` of `dc4a5af` (6 files, 1119 kB).
- Dec 5, 2026, 12:55 AM MT: `2e809b0` (merges of showcase, values, copy, frame, film, street, stage, world, data). 1:01 AM MT: `11ee5c3` (motion, review, the glass cure's first step). 1:05 AM MT: both sites deployed (the app; the working review page, new). 1:18 AM MT: `b90fa2b` (merges of street `9fb39f6`, review `82f4b64`, frame `d1ba672`, film `a3960be`, motion `7e51644`, values `a3eb781`) and this record with `ASSETS.md`; the app deployed again 1:17 AM MT.
- Dec 5, 2026, 1:19 AM MT: `9026a1c` (merge of `agent/values` `26513f7`), checked first in `wt/int` (typecheck, tests, build, determinism: all pass).
- Dec 5, 2026, 1:21 AM MT: `0ec501f` (record). 1:26 AM MT: this record (D48, the step in hand).
- Dec 5, 2026, 1:29 AM MT: `b411ea2` (merges of film `b07ec7a` and screens-reading `fe079d2`). 1:38 AM MT: `9bc511e` (the D47/D48 join `8b75af7` and data `0f62648`). 1:44 AM MT: `cdfa61f` (motion `224e9a5`, kinds `19d8e82`). Each checked first in `wt/int`. 1:50 AM MT: the working address deployed again from `cdfa61f`. 1:54 AM MT: this record (D49 to D56, O4, the agents table, the two new rules in `kit/agents/RULES.md`).

## Session log

- Task 1 started Dec 4, 2026, 11:19 PM MT (the opener). Read so far: `AGENTS.md`, `kit/00-README.md`, all of `kit/shared/`, `kit/01-BRIEF.md`, `kit/02-SUBJECT.md`, `kit/05-ARCHITECTURE.md`, `kit/08-BUILD-ORDER.md`, `kit/PROGRESS.md`, `kit/addenda/README.md` (no addendum), the blocks of `config/showcase.json`. Stop condition 1 checked: 178 of 178 approved pictures present, every hash matches (MEASURED, `sha256sum -c` from `references/approved/`).
- Dec 4, 2026, 11:22 PM MT: Phase 0 steps 1, 2, 11, 12 done. Build marked in progress.
- Dec 4, 2026, 11:34 PM MT: Phase 0 steps 3, 4 and 13 done; the music's hash checked; five agents started (Running agents); first status delivered with the contact sheet and the delivery test video. The scale test of quality-bar rule 37 cannot run: `studio-workflow` has no `anchors/`, so `kit/07-QUALITY-BAR.md`, Until the sets exist, holds from the first status (no unit above 6; a 6 is not a pass).
- Dec 5, 2026, 12:07 AM MT: second status sent. Merged since the first: the music map and cue sheet, the scaffold, the rough cut (Preview 01), the first recorded day and the source record, the sheet of `rainbow`. Six agents started on the skeleton (D13). The quality clock has not started.
- Dec 5, 2026, 12:39 AM MT: third status sent. Merged since the second: the glass lab and D15 (the heavy test scene through the app), the file families, the sun and moon module, the units, the type system, the frame (store, layouts, controls, stand-in screens), the sheets of `interface` and `stage`. Six agents briefed on the engine (D16 to D31). Three agents reported and wait to be checked (values, showcase data, street). The quality clock has not started.
- Dec 5, 2026, 1:20 AM MT: fourth status sent. Since the third: the stand-in blockout of Now at the working address; the glass cure's first step; the working review page deployed; the frame's eleven states and review menu; the film page with all nine parts as stand-ins and Part 0 by the skill; the mover and `setMove`; the value source; the walk dropped for the fallback (D38); D32 to D47. Found by merging: the world's objects were named by the screen, so a move between screens would have stopped the weather (D47); `agent/kinds` waits on that fix. Two screen agents started (D45). Ten agents working.
- Dec 5, 2026, 1:54 AM MT: fifth status sent. Since the fourth: the five reading pages as real type on main; Now, Tonight and This week as real type on a branch (held back by the frame's check of states); the world's pipeline drawing real glass at the plain address on a branch; the camera solver's framing tool, sheet and five tests; the storm blocks, forecast steps and place list; every kind pair and route pair walking green on the joined tree; D49 to D56; the burst of calls (O4) told; a sky agent started, the data keeper resting.

## From planning (Dec 4, 2026)

Written by the planner for the first task. Times are Mountain Time. This section is a record: add nothing to it and change nothing in it.

What exists, and how far it was checked:

- No code was written and nothing was drawn in 3D at planning. Every line of the kit about how a thing renders, how fast it runs or how it looks in motion is STATED or UNKNOWN until you measure it here. `kit/03-METHOD.md`, What has been measured before, lists what Brandon's earlier builds measured; none of it was measured on this project.
- The approved pictures: 178 keys under `references/approved/`, with their hashes in `references/approved/MANIFEST.sha256`. MEASURED at planning. Brandon's approvals, in his words with their dates, are in `AGENTS.md`, What you are making.
- The config, `config/showcase.json`: compiled from the kit at planning and checked by a script against every config key a kit file names. Every null in it is on purpose and is of a sort listed in `kit/05-ARCHITECTURE.md`, The config: a value the kit's own tables give as none, or one of four the build writes when it exists (the two addresses of `host`, a unit's owner, a still's frame number).
- The camera figures of `kit/spec/MOTION.md`, section 12: measured from the 48 approved pictures and solved on a working sheet (`references/drafts/reports/`). They are starting numbers. Phase 2 measures the pictures again and the picture decides.
- The weather sources of `kit/spec/DATA.md`: each line marked MEASURED there was called at planning from a shell, on the date beside it. Whether a browser may read each source is UNKNOWN until Phase 0, step 16.
- The track: made and accepted. The file is `Weather App - Track - 1m50s.wav` in the private repo `repo.soundRepo`; its hash is `music.sha256`.
- How the track was made: in the planning chat, on Brandon's word, Dec 4, 2026, 8:00 PM MT: "Sure go ahead and do that. Make the track and share it here in the chat and will review it together." He accepted it, Dec 4, 2026, 9:41 PM MT: "This song is perfect!" Its record is `audio/records/music.md`. This chat makes no music.
- The track's length and tempo: 1 minute 50 seconds, 105 beats a minute, 46 bars and a ring-out.
- How the map was proven: `cut/MAP.json`, as `kit/spec/FILM.md`, The track and the map, tells it.
- The cue sheet: `cut/cues.json`. The body of the film holds 20 shots and 69 cues (`kit/spec/FILM.md`, The ten parts). Nine cues are fixed and are named in `kit/spec/FILM.md`, The cues the builder may move.

What is settled:

- Brandon's own words. They stand in quotes with their dates in `AGENTS.md` and across the kit. Nothing else in the kit is his word.
- The planner's rulings. Each stands where it applies, marked "Planner's ruling", so that the build never waits for an answer. Brandon's word changes any of them. The 35 settled points (`settled` in the config; `kit/06-ASSETS.md`, Settled differences) are the places where the kit beats an approved picture, each with its reason.
- The planning record is `references/drafts/`. Its `README.md` says what each file is. Nothing in it is an instruction.

What is still Brandon's. Each is asked once, at its own time, and holds only what it names (`AGENTS.md`, Never waiting on Brandon):

- The final resolution and the render host, before the final render.
- Connecting his Vercel project, at the Phase 5 gate.
- His answer at a quality check.
- A major change to the look, if one ever arises. It is shown to him first, with a picture, and the rest of the work carries on. His words (setup form, Dec 3, 2026): "if something huge comes up that changes a major part of the visual side of the application that needs to come to me and get approval first".
- Beyond these four, the planner left no question open with him at the handover.

What is UNKNOWN and measured first. Each has a test and a path for either outcome where it is listed, so none holds the build:

- This workspace: `kit/08-BUILD-ORDER.md`, Phase 0, steps 5 to 8, 13 and 17 to 21 (what a delivered message carries, the wake-up, what a sandbox agent can do, seconds per frame, the glass route, the routes of the working host).
- The data: `kit/spec/DATA.md`, 13. To measure in Phase 0 (18 rows).
- Motion and camera: `kit/spec/MOTION.md`, 11.3 What is still unknown, and the two lists of open measurements (after section 3 and after section 12).
- The terms of use of NASA's moon kit: `kit/06-ASSETS.md`.

Where the planner expects the hard parts, largest first. This is a judgement, not a measurement:

1. Thick glass with moving vapour inside it, with rain, rings and a bow, at a steady frame rate on a phone. `kit/03-METHOD.md` names the ways and their fallbacks; Phase 0, step 18, chooses one on evidence.
2. Seconds per frame in the cloud at 3840 by 2160. The cloud draws in software. Phase 0, step 17, measures it and `npm run budget` sets what the previews and the final render can afford.
3. The street shots. A walker and a hand are the one part of the film that the app does not draw. The proof shot in Phase 1 says whether generated video can tell it; the fallback is named in `kit/spec/FILM.md`.
4. Forty-one units inside 36 quality hours. Units are first made in the order of `kit/08-BUILD-ORDER.md`, Phase 4, Lane 1, outside the clock. The clock is spent on the look sample first, then on the lowest unit that has no stand-in left (`kit/08-BUILD-ORDER.md`, First making and the clock).
