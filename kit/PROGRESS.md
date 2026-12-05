# Progress

The Builder's memory. Read it at the start of every task and after every compaction, then read `AGENTS.md` whole: its Memory section lists what to read next. Keep every section. Write `none` where there is nothing.

## Status

- Build: in progress
- Phase: 0 (Ground truth)
- Step in hand: Phase 0. Done: 1, 2, 3 (first push), 4 (`npm run clock`, `npm run look`), 11, 12, 13 (wake-up set); 14 in part (the music is cloned at `audio/private/` and its hash matches). In hand: 5 (first status, sent with this push); agents on 7 (`sandbox_prober`), 8 and 19 (`scaffold_builder`), 17 and 18 (`glass_prober`), 14 (`music_mapper`), 15 and 16 (`data_keeper`). Next for the lead: read the agents' reports, check their branches, merge; 6 (workspace record, `npm run caps`), 9 (the scale test cannot run: no comparison pictures), 10 (deploy as soon as the scaffold builds), 20, 21. Every task starts with `npm run clock -- --start`. (Written again at every status.)
- Review: not reached
- Quality check: not reached
- Extensions: 0
- Shared rules: `kit/shared/` copied from `studio-workflow` at commit: 7921650d2b5e2288accaab67160e6c841546b52b (copied again by the Builder in Phase 0, step 2, Dec 4, 2026, 11:22 PM MT. MEASURED: `studio-workflow` HEAD is that same commit and all six files are byte for byte the planner's copy. `studio-workflow` has no `anchors/` folder, so the comparison pictures of quality-bar rule 28 do not exist: `kit/07-QUALITY-BAR.md`, Until the sets exist, holds.)
- Wake-up: set (Dec 4, 2026, 11:23 PM MT). One repeating wake-up every 30 minutes (`work.statusMaxGapMinutes`), named "Weather App build wake-up", automation id `eea3dbe3-24c1-4bae-8068-8146b9ad34fa`, delivered into this chat; first run 11:53 PM MT. MEASURED: created and active. What it does when it fires mid-turn is UNKNOWN until it is seen.
- Review page: none
- Working address: none (the build's own preview address, `host.whileBuilding`, written at Phase 0, step 10; every status carries it)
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

- Dec 4, 2026, 11:33 PM MT, first status: `references/contact-sheet.jpg` (the 178 approved pictures, 4000x8129) and `Weather App - Delivery Test - Approved Pictures - 960x540.mp4` (10 s, five approved desktop screens; made by ffmpeg, kept in `out/work/status/`, not committed). Nothing drawn by the app exists yet.

## Clock

Last tick of `npm run clock`.

```text
Tick at Dec 4, 2026, 11:34 PM MT: 0 h 07 min since the last tick, 0 h 00 min added to the quality clock.

Quality clock: 0 h 00 min used of 36 hours, 36 h 00 min left.
The clock is not running; it has not started yet (making a unit for the first time is outside it).
Quality check: not reached. Build team finished: no.
Last tick: Dec 4, 2026, 11:34 PM MT. Last status: Dec 4, 2026, 11:34 PM MT.
Aim 9, minimum 7. A 6 is a stand-in number, not a pass.
Project: no number yet (none of the 41 units has a number). Lowest unit: none yet.
Build time so far, a measurement only: Phase 0 0 h 07 min.
```

No unit has a number yet: nothing is built. The clock has not started; it starts when `rainbow` has no stand-in left and its floor round "First look" is logged.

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

none

Recorded days (`kit/spec/DATA.md`, 10.12 Recorded days). One line each: the id, when it was made in Mountain Time, what it holds (NWS replies only, or the Map's files as well), and whether its manifest test is green.

- none
- The recorded day the film uses (`film.realDataDay`): none (written at the Phase 5 gate, with why it was chosen)

## Tool record

none

## Source record

none

## Pinned versions

none

## Render budget

none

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

## Notes from Brandon

- Dec 4, 2026, 11:19 PM MT: the opener (above). No line of it differs from the config, so nothing is overridden. Both Notes permissions are given.

## Probe results

- P1, Dec 4, 2026, 11:35 PM MT, a sandbox agent's machine (`sandbox_prober`, first report; the lead checked the starred lines itself).
  - MEASURED by the agent: 4 CPUs (Xeon 2.9 GHz, KVM), 7.8 GiB RAM, no swap, 17 GB free of 25 GB, Ubuntu 26.04.1, node v20.20.2, npm 10.8.2, Python 3.14.8, ffmpeg 8.0.1, git 2.53.0. Chrome for Testing 159.0.8154.6 under `~/.cache/ms-playwright/chromium-1255` (ships `libvk_swiftshader.so`); the headless shell there is a link to the same binary; `/opt/pplx-chromium/chrome` is Chromium 156.0.8078.48. cgroup limits UNKNOWN.
  - MEASURED*: a sandbox agent clones this repo, commits with the right identity and the one trailer, and pushes its own branch (`agent/sandbox-test` at `45e42ab`, fetched and read by the lead). It also reads the private sound repo. No bundle is needed.
  - MEASURED*: a sandbox agent returns a video by message: `sandbox-test-960x540.mp4`, 951,339 bytes, h264, 960x540, 30 fps, 150 frames; the sha256 the lead computed on arrival equals the agent's (`5421ec35...c15e`).
  - MEASURED*: an agent's message carries a file up to 50 MiB and no more. 10,485,760 bytes arrived whole and so did 51,380,224 bytes (49 MiB), each with its sha256 equal on arrival. 60 MB and 250 MB were refused at the sender with "Attachment is larger than 50 MiB" (STATED by the agent; neither reached the lead). So `work.maxFileMB` 50 fits the agents' hand-off as it is.
  - Still to come from it: WebGL2 with no window (which flags, which limits), the software frame time, the largest image a reviewer reads unscaled, detached jobs.

## Declined issues

none

## Open items

- O1. The comparison pictures of quality-bar rule 28 do not exist (`studio-workflow` at 7921650 has no `anchors/`), so the scale test of rule 37 cannot be run and no unit can be given 7 or more. Not a blocker: `kit/07-QUALITY-BAR.md`, Until the sets exist. Said in the first status.
- O2. The largest file a delivered message carries: UNKNOWN until the first real 3840x2160 clip is sent (decision D6).

## Review items not done

none

## For Brandon to decide

none

## Running jobs

none

## Running agents

All on Claude Fable 5.2, the lead's own model, so none is weaker than the lead. Each has a 45 minute limit (`work.agentWaitMinutes`), a heartbeat push every 20 minutes and reports by message. The rules every agent reads: `kit/agents/RULES.md`.

| Agent | Machine | Branch | Work | Started (MT) | Limit (MT) | State |
| --- | --- | --- | --- | --- | --- | --- |
| `sandbox_prober` | its own sandbox | `agent/sandbox-test` | Phase 0 step 7: clone, push, return a video, WebGL2 with no window, largest image a reviewer sees unscaled, detached jobs | Dec 4, 11:32 PM | 11:57 PM | running |
| `scaffold_builder` | its own sandbox | `agent/scaffold` | Phase 0 steps 8 and 19: Vite, React, TypeScript, three.js; config loader; seeded random; `window.drawn`; `capture`; `still`, `determinism`, `caps`, `budget`, `test`, `gate` | Dec 4, 11:32 PM | Dec 5, 12:17 AM | running |
| `glass_prober` | its own sandbox | `agent/glass` | Phase 0 steps 17 and 18: the heavy test scene and the glass route, under `src/world/test/` and `lab/glass/` | Dec 4, 11:32 PM | Dec 5, 12:17 AM | running |
| `music_mapper` | the lead's machine, worktree `/home/user/workspace/wt/audio` | `agent/audio` | Phase 0 step 14: `npm run audiomap`, `npm run cut`, the cut list tests | Dec 4, 11:32 PM | Dec 5, 12:17 AM | reported 11:45 PM; checked and merged at `e9571dd`; now on the rough cut (Preview 01) and `cut/SHOTS.md`, limit 12:32 AM |
| `data_keeper` | the lead's machine, worktree `/home/user/workspace/wt/data` | `agent/data` | Phase 0 steps 15 and 16: the public repo `Weather-App-Data` with the scheduled job and its limits; the sources called from a browser; the first recorded day | Dec 4, 11:32 PM | Dec 5, 12:17 AM | running |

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

## Session log

- Task 1 started Dec 4, 2026, 11:19 PM MT (the opener). Read so far: `AGENTS.md`, `kit/00-README.md`, all of `kit/shared/`, `kit/01-BRIEF.md`, `kit/02-SUBJECT.md`, `kit/05-ARCHITECTURE.md`, `kit/08-BUILD-ORDER.md`, `kit/PROGRESS.md`, `kit/addenda/README.md` (no addendum), the blocks of `config/showcase.json`. Stop condition 1 checked: 178 of 178 approved pictures present, every hash matches (MEASURED, `sha256sum -c` from `references/approved/`).
- Dec 4, 2026, 11:22 PM MT: Phase 0 steps 1, 2, 11, 12 done. Build marked in progress.
- Dec 4, 2026, 11:34 PM MT: Phase 0 steps 3, 4 and 13 done; the music's hash checked; five agents started (Running agents); first status delivered with the contact sheet and the delivery test video. The scale test of quality-bar rule 37 cannot run: `studio-workflow` has no `anchors/`, so `kit/07-QUALITY-BAR.md`, Until the sets exist, holds from the first status (no unit above 6; a 6 is not a pass).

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
