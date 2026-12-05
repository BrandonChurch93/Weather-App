# 08 · Build order

Project: Weather App. Kind: an app that also gets a film.

Work the phases in order, marking each in the Phases table of `kit/PROGRESS.md` (format: kit/shared/status.md). A phase ends when every gate line is met with evidence: run `npm run gate -- --phase N`, mark it `done`, commit, push, deploy, deliver the status, start the next phase. A status or a question is never a pause [HOUSE-RULES 7].

Build work has no hour cap; the only clock is the quality clock [HOUSE-RULES 3; kit/shared/quality-bar.md, rules 6 to 10]. A phase has a limit only where Brandon stated one.

How a gate line is met:

- Publish or push: done, or the failure logged; after Phase 0 neither holds the build.
- Machine check: green, or logged as a severe open item after `work.tries` attempts. The parts check is met only when green; a stand-in is ended with its fallback, never logged.
- Quality: by kit/shared/quality-bar.md only, never by "rounds ran out" [HOUSE-RULES 3, 3c].
- Sound: exists, or the log says why not; it never holds a gate.
- Record: written; a failed lookup records `not found` and what was tried.

Statuses: kit/shared/status.md; HOUSE-RULES 2 to 7, 5a. Waiting on Brandon: HOUSE-RULES 22, 23.

What this file adds for this project (planner's rulings, Dec 4, 2026, unless a line is in quotes):

- No phase has a review stop. Brandon, Dec 4, 2026, 4:23 PM MT: "They should not be constantly blocked waiting for my decision. They should be able to work pretty much start to finish and share screenshots with me along the way constantly so I can always see the progress soon as a live version is up. They should start sharing a link so I could click on it and do it live." And Dec 4, 2026, 9:57 PM MT: "There should be no stopping in that chat. It should build the whole thing in one shot and needs to send me screenshots along the way so that I can review its progress and tackle any drift that happens." So every "Review stop" line below reads no, and `review.stops` in the config is empty.
- Every phase names its "Read first" files. Read them again at the start of the phase and after every compaction (`AGENTS.md`, Memory).
- The film is built beside the app from the first day, as numbered previews (The numbered previews, below).
- The floor rounds are named under The floor rounds, below. `AGENTS.md`, The floor, points here.
- Two things are in every status from the first deploy on: the working address, and the newest pictures (`AGENTS.md`, Showing the work).

## Before Phase 0, in every task

1. Fetch and merge the build branch. Read `AGENTS.md`, `kit/00-README.md`, `kit/PROGRESS.md`, `kit/addenda/` and `kit/shared/`. Run `npm run clock -- --start` if it exists; it starts no clock and only marks the start of the task (`kit/05-ARCHITECTURE.md`, The quality clock).
2. Carry on from the state in `kit/PROGRESS.md`: `complete` follows the stop rule in `AGENTS.md`; an extension, review round or quality check resumes after its last logged step; a review waiting for Brandon builds nothing and re-delivers its block.
3. Deliver the opening status. In the first task it is the first status of Phase 0, step 5, and is not sent twice. Never redo a `done` phase. Pick up running jobs, agents and open review items.

In this project, also in every task: check stop condition 1 of `AGENTS.md` first (the manifest of the approved pictures), and check that the wake-up is `set`, or `paused` while a quality check, the final resolution or his own render waits for him (`AGENTS.md`, Waits).

## Phase 0 · Ground truth

Read first: `AGENTS.md`; `kit/00-README.md`; every file in `kit/shared/`; `kit/01-BRIEF.md`; `kit/02-SUBJECT.md`; the four files in `kit/spec/`, once, whole; `kit/03-METHOD.md` (What has been measured before; Devices and budgets); `kit/05-ARCHITECTURE.md`; `kit/PROGRESS.md` (From planning).

1. Check the opener and switch to its mode (kit/shared/openers.md).
2. Copy `HOUSE-RULES.md`, `PERPLEXITY-FACTS.md` and the whole `shared/` folder from `studio-workflow` (`repo.sharedRulesUrl`) into `kit/shared/`. Record its commit in `kit/PROGRESS.md`. If the fetch fails, use the repo's existing copy (the planner's, of commit `repo.sharedRulesCommit`) and say so. If the newer copy differs on a point this kit cites by rule number, log the difference under "Decisions made by the Builder"; the house rule wins.
3. Write `in progress` under Build and push. If the push fails twice, stop as `AGENTS.md` says.
4. Build `npm run clock` and `npm run look`.
5. Prove a delivered message carries attached screenshots and video; measure the largest file each hand-off way carries. Deliver the first status: the contact sheet of the approved pictures (`references/contact-sheet.jpg`), what has been checked so far, and three lines saying what comes next. Step 13 is done before it, and no later step is waited for.
6. Record the workspace, versions and callable tools; run `npm run caps`; confirm `ffmpeg`; record whether the repo is private and the sound budget [HOUSE-RULES 17].
7. Test whether a sandbox agent can clone, return a video and push, and the largest image a reviewer sees unscaled.
8. Scaffold the config, seeded random, sampler, frame interface and `capture` mode, with a test scene as heavy as the project's heaviest scene. Build the remaining Phase 0 helper commands and run `npm run budget` and the cross-machine PSNR test.
9. Run the quality scale test in kit/shared/quality-bar.md, rule 37. It never blocks the build.
10. Deploy and record the address in `kit/PROGRESS.md`, on the "Working address" line. `README.md` never carries the working address, which is a Perplexity address (`AGENTS.md`, What you are making).

Project steps, in this order after step 3 where they can be, and none of them waiting for another:

11. The opener against the config, line by line, once (`AGENTS.md`, The opener). Record the opener word for word under "Opener", and whether each of the two Notes permissions is given.
12. The approved pictures: every key in `keys` exists and every hash in `references/approved/MANIFEST.sha256` matches (stop condition 1).
13. The wake-up, before the first status: one repeating wake-up every `work.statusMaxGapMinutes` minutes (`AGENTS.md`, Waits). Record its state on the "Wake-up" line.
14. The music. Create the private repo `repo.soundRepo` if it does not exist, clone it at `audio/private/`, put the music file there, and check its hash against `music.sha256`. If the file is not to be had, build on the committed map and say so in each status (`AGENTS.md`, Sound). Then run `npm run audiomap`: the committed `cut/MAP.json` is proven against the file two ways that need no ears, as the `beat-sync` skill does it. If the proof fails, the new map is yours to make by `kit/spec/FILM.md`, If the track changes.
15. The data repo, if permission 1 is given: create `repo.dataRepo` and set up the scheduled job as `kit/spec/DATA.md` says. Measure the job's limits on this account before the schedule is fixed: the shortest interval a schedule truly keeps, how late a run starts, the minutes a run uses, the largest file. Record them under "Source record". With no permission: `kit/spec/DATA.md`, If there is no data repo.
16. The weather sources, called from a page on the working address in a real browser, not from a shell: each source of `kit/spec/DATA.md`, with what it sends back, how long it takes, whether the browser is allowed to read it, and what it does for a point outside the coverage (`kit/spec/DATA.md`, Outside the coverage). Record each under "Source record" as MEASURED. A source that fails here gets its named fallback from `kit/spec/DATA.md`; it is not a blocker. While the sources are being called, make the first recorded day: the replies as received, kept byte for byte under `data/recorded/<id>/` with its list file `manifest.json` (`kit/spec/DATA.md`, 10.12 Recorded days). If a source does not answer then, the Fallback there holds and nothing waits.
17. The heavy test scene of step 8 is this project's heaviest view: one glass sculpture with vapour inside it, rain falling from it with rings and crowns on the water, the sea, the sky at dusk and the bow, on the three reference frames (`sizes`) and at 3840 by 2160 in `capture`. Measure seconds per frame at each level of `tiers` and the frame rate live. The cloud machines draw in software [PERPLEXITY-FACTS], so these numbers bound the render and say nothing about a visitor's phone.
18. The glass route. `kit/03-METHOD.md` names the ways thick glass can be drawn and what each costs. Draw the test sculpture each way, measure, look, choose, and log the choice with the stills under "Decisions made by the Builder". The others stay written down as fallbacks.
19. Pin the versions of the stack (`kit/05-ARCHITECTURE.md`, Stack) and record them.
20. The working address: routes are real paths. Open `/map` directly on the working host; if the app loads, paths stand, and if not, the same names are used after `#/` (`kit/spec/SCREENS.md`, Addresses, R07). Log which. Every route then opens directly and after a reload; the address opens signed out in a fresh browser; the size of the first load is measured.
21. One rough glass cloud, moving, over moving water, at the working address, on the three layouts. It is a stand-in and is named one. With it, offer Brandon the probe address (`?mode=probe`) once, in one line: it gives the frame rate on his own phone as text he can paste back. Nothing waits for it.

Brandon receives: the first status with the contact sheet of the approved pictures (`references/contact-sheet.jpg`) and three lines saying what comes next; then, in the statuses that follow, the still of the test scene on the three sizes, the working address as soon as step 10 has one, and the probe address with step 21.
Gate: a push succeeded; `kit/shared/` copied with its commit; records, delivery test and PSNR logged; deployed or reason logged; the manifest check green; the config loads and its failure cases fail; `npm run clock` ticks and survives a restart; the test scene draws on the three reference frames in `capture`, twice, with the same hashes (`npm run determinism`); the wake-up `set`, or `not set:` with the reason; the source record written; the first recorded day written with its manifest, or the reason logged; each of the job's limits written, or its measure logged under "Running jobs" with the hour it ends (the 24 hour run of `kit/spec/DATA.md`, 13. To measure in Phase 0, row 2, runs on into Phase 1, and its result and the path taken are written when it ends); the glass route chosen and logged; the music's hash checked or the reason logged.
Review stop: no.

## Phase 1 · The rough cut

Read first: `kit/spec/FILM.md`, whole; `cut/MAP.json` and `cut/cues.json`; `kit/01-BRIEF.md` (Shot by shot; Timing; The camera); `kit/03-METHOD.md` (The prompt opening); `kit/spec/SCREENS.md` sections 2, 3 and 6; `kit/spec/DATA.md` (the showcase day); the skills `beat-sync` and `synthetic-query-typing`.

Builds: for the film, the music map proven (Phase 0, step 14), the cue sheet compiled by `npm run cut` into `cut/CUTLIST.json` and `cut/CUES.md`, the shot plan `cut/SHOTS.md` (lens, move, framing and focus for every shot), and the rough cut on the real music: `npm run animatic` lays the approved pictures on the cut list, each with a small shot label in one corner. That is Preview 01. With it comes the street's proof shot: if permission 2 is given, one generated clip of the walk, made to learn whether the street can be told this way; if it is not given, or the clip fails, the named fallback of `kit/spec/FILM.md`. For the app, the skeleton: every address of `kit/spec/SCREENS.md`, Addresses, on the three layouts, with the real type, the real words from the one copy table and the Showcase data of the showcase day, over flat stand-ins. The recorded days: the rest are recorded in this phase, to three in all on three different dates, one of them with rain in the forecast, each under `data/recorded/<id>/` (`kit/spec/DATA.md`, 10.12 Recorded days). A date cannot be hurried: a recording still owed at the gate is logged under "Running jobs" with the day it is due, and the phase does not wait for it. The unit sheets of `rainbow`, `interface` and `stage` are written (`AGENTS.md`, Memory).

Brandon receives: Preview 01 as a video file in the chat, the working address with the skeleton, and the working review page.
Gate: the cut list has no gap and no overlap; `npm run cut` stops on no cue; every cue marked `fixed` lands on the frame of its hit or the frame before; the frame count of Preview 01 equals its length times its rate; every address opens on the three reference frames; the tests of `kit/spec/SCREENS.md`, Numbers that must agree, are green on the showcase day and on each recorded day that exists; the rough cut is on the review page and a status was delivered.
Review stop: no.

## Phase 2 · Engine and blockout

Read first: `kit/spec/MOTION.md` sections 1, 2, 9 and 12; `kit/spec/SCREENS.md` section 4; `kit/05-ARCHITECTURE.md`; `kit/shared/quality-bar.md`, Two teams; `kit/07-QUALITY-BAR.md` (Until the sets exist).

Builds: the whole product end to end on stand-ins; only the cameras, the layout and the type, the Showcase data, the two clocks, the loops, the moves and the film's timing are real. Every part listed as `stand-in`; remaining helper commands built.

- The cameras. Measure the 48 pictures again and solve every camera as `kit/spec/MOTION.md` section 12 does (12.2 Now, 12.6 the other screens, 12.7 the Map, 12.8 Storm). Where your measure differs from a figure there by more than the tolerance of 12.15, yours is logged beside it and the picture decides. The tests `level-horizon`, `framing`, `rigid-glass`, `heading` and `comfort` run on the stand-ins' boxes.
- The clocks and the moves. World time and motion time, the loop, the schedule and the beat (`kit/spec/MOTION.md`, 2.1); every move of section 9 between screens, kinds, places and layouts; turning the hours and its ways back; the weather never stopping through a move (law M11), proven on stand-in rain.
- The film, recorded from the app itself, frame by frame in `capture`, on stand-ins, with the street's proof shot or its fallback and the prompt opening in place. That is Preview 02, the whole film. In it the shot `tour:map` plays a recorded day and carries the real-data line: the Map where a recorded day can play it, and until one can, the Places screen on a recorded day (`kit/spec/FILM.md`, The real-data line). If no recorded day exists yet, the shot plays the showcase day, the line is left out, and the status that sends the preview says so.
- The first judged list: each unit's four stills and its clip (`units`), captured from the blockout so that every later round is taken from the same views.

From here two teams work at once; the lead builds nothing (quality-bar.md, rules 46 to 49). Sound starts now.

Brandon receives: Preview 02, the whole film as a blockout on the music, and the working address with every screen walkable on stand-ins.
Gate: the five tests of `kit/spec/MOTION.md` 12.15 green on the three reference frames; `npm run determinism` green; every address, every one of the 25 kinds by `?kind=` and every move of section 9 runs without a stop in the weather; the floor round "R4 blockout" is logged; the blockout plays from the deployed address; every part registered; judged list written.
Review stop: no.

## First making and the clock

Planner's ruling, Dec 4, 2026, for Phases 3 to 6. It departs from rules 7 and 9 of `kit/shared/quality-bar.md` and from the last sentence of house rule 3, and `kit/00-README.md`, Which file wins, lists both departures.

- Making a unit for the first time is build work, whoever does it and whoever's folder it is in. It is outside the quality clock and never sets the clock running. A unit is being made for the first time until its last stand-in is gone and its floor round "First look" is logged (The floor rounds, below).
- Who makes what. The build team stages the unit in `src/scenes/<unit>/`, or in `src/film/` for the film-only units. Where the unit needs a shared part that `src/world/` does not hold yet, the quality team makes that part from the "Look lock" recipes, to the plain level the recipe gives, and that is first making too. The build team never writes in `src/world/`. Before "Look lock" is written the one unit made this way is `rainbow`, by the quality team (Phase 3).
- What the clock counts. A clocked round is a round of `kit/07-QUALITY-BAR.md`, Rounds and their limits, that is not a floor round, with the fixing a round leads to. It is run only on a unit that has no stand-in left and whose "First look" is logged. The clock runs while at least one clocked round is in hand, and the lead turns it off when none is (`kit/05-ARCHITECTURE.md`, The quality clock). Hours are wall hours, counted once however many agents work at the same moment.
- Order. Among the units that have no stand-in left, the lowest is worked first [quality-bar.md, rule 11]. A unit that still has a stand-in is not chosen by its number: it is finished in the order of its lane (Phase 4).
- A stand-in that will not go is ended by the fallback chain of `kit/03-METHOD.md`, The parts register and fallback chain. It is never left in.
- Half of the hours is not a stop. Rule 9 keeps half of the hours until the build team has finished, and house rule 3 ends: "Half of the quality hours are held back for the finished film." In this project that half is never used to stop quality work: clocked rounds go on, lowest unit first, until `quality.hours` are used up, before the freeze or after it. Reason: Brandon, Dec 4, 2026, 4:23 PM MT: "They should not stop working unless they hit a nine or higher on the quality rating." A stop at half of the hours, with the build team still at work, would be a stop his words do not allow. He has said the same of another build, and it is given here as said there and not of this project (the build chat of Desert Tomb Expedition, Dec 4, 2026, 2:16 PM MT, recorded in that repo's `kit/PROGRESS.md`): "You should be improving the graphical quality of everything across the board nonstop. The 36 hours isn't a hard budget. We can extend that at any time what I like to do is just have you run for 36 hours and then review on how good everything looks if something still need work we'll go from there". Fallback: none needed; his word in this chat changes it.
- When the hours are used up the quality check goes to him, whatever phase the build is in (`AGENTS.md`, The quality check). Expect it at `quality.hours` hours of quality work: it is sent if any unit is under the minimum, and until the comparison pictures exist no unit can be given 7 (`kit/07-QUALITY-BAR.md`, Until the sets exist), so it comes unless he has accepted every unit by then. It is the one planned question about quality and is no fault of the build. Clocked rounds stop. The build team and first making carry on, the quality team's agents go on making the shared parts that are still missing, and the floor rounds are still run. The final render and `BUILD COMPLETE` wait for his answer [quality-bar.md, rule 18].

## Phase 3 · The look sample (quality team)

Read first: `kit/04-LOOK.md`; `kit/03-METHOD.md`, whole; `kit/spec/MOTION.md` sections 2, 3.0, 3.6, 7.1, 7.2 and 12.2 to 12.5; `kit/06-ASSETS.md`; `kit/07-QUALITY-BAR.md`; the sheet `kit/sheets/rainbow.md`.

The quality team takes `rainbow`, the Now screen at the moment (`showcase.moment`) on the three layouts with its close-up, toward the bar. It holds most of what the project shares: the glass, the vapour inside it, rain that falls and lands, the rings on the water, the sea, the sky at dusk, the bow, the platforms with their small icons on desktop, the hour ring on iPad and iPhone, and type over a bright sky. The build team does not wait; Phase 4 runs alongside. The quality clock starts when the first scene has no placeholder [quality-bar.md, rule 8]: here, when `rainbow` has no stand-in left and its floor round "First look" is logged. Making it for the first time is outside the clock (First making and the clock, above). When the sample reaches 7, or a quarter of the quality hours are used, the quality team spreads to every unit [quality-bar.md, rule 50].

Until the comparison sets exist no unit can be given more than 6 (`kit/07-QUALITY-BAR.md`, Until the sets exist). So here the sample "reaches 7" when it is `6, clear`, and the quarter of the hours holds as written.

It writes "Look lock" in `kit/PROGRESS.md`: settings, what worked and its cost, recipes for the glass (its thickness, its bend, its edges, what is seen through it), the vapour, the rain and where it lands, the water, the sky by hour, the bow and the halo, a plate with its small icon, a sculpture at 48 CSS px, and type over the brightest sky.

Brandon receives: the look sample beside `desktop-01`, `ipad-01` and `iphone-01`, side by side and unmarked; the close-up beside `showcase-rainbow`; a clip of one loop; the working address opened on it.
Gate: comparison images committed; "Look lock" written; score and faults in `kit/FAULTS.md`.
Review stop: no.

## Phase 4 · The remaining units (build team)

Read first: the sheet of the unit in hand, `kit/sheets/<unit>.md`, written before work on it starts; "Look lock" in `kit/PROGRESS.md`; for Live mode, `kit/spec/DATA.md`, whole; for a film part, its part of `kit/spec/FILM.md`.

Builds: the other 40 units, in five lanes. As many lanes run at once as `work.agentsAtOnce` leaves free after the quality team's agents and the critics of the round in hand are counted; the lanes that wait are taken up as agents come free, in the order 1, 2, 5, 3, 4 (planner's ruling, Dec 4, 2026). Each unit is made for the first time outside the clock (First making and the clock, above). Inside a lane the order is as written; a unit that waits on another takes the next one meanwhile. No unit is marked finished while quality hours remain [quality-bar.md, rule 54].

- Lane 1, the kinds (24 units). First the four kinds of the portfolio loop (`loop.kinds`). Then the kinds the film's parts `desk` and `closeups` show, in the film's own order: the Order column of the table in `kit/spec/FILM.md`, The kinds the film shows, passing over a kind that is already made. Then the rest in the order of `kit/02-SUBJECT.md`, The 25 kinds. Each is staged from the look sample's recipes: its sculpture, its weather, its sky and its water at its test hour (`kinds.<kind>.testTime`).
- Lane 2, the screens (10 units): `tonight`, `week`, then the five reading pages `wind`, `humidity`, `pressure`, `sun` and `moon`, which share one camera, then `map`, `storm`, `places`. `storm` needs the kind `thunderstorm`; `map` needs the fields of the scheduled job or their Showcase copies.
- Lane 3, the families (3 units): `interface`, then `icons` (39), then `glyphs` (22). `icons` waits for the "Look lock" recipe for a sculpture at 48 CSS px.
- Lane 4, the data: Live mode end to end against the real sources, the scheduled job running on its own, the states of `kit/spec/SCREENS.md` section 5, and a point outside the coverage. It is not a unit and it is build work outside the clock.
- Lane 5, the film (3 units): `stage`, then `street`, then `desk`. `desk` needs three kinds built.
- The portfolio loop: its first preview is made as soon as the kinds of `loop.kinds` exist, and sent in the next status. It is not asked about.

Brandon receives: each unit's screenshots beside its approved picture as it lands, a new numbered preview of the film as The numbered previews says, the loop's preview, and the working address in every status.
Gate: every unit built with no stand-in left; parts check green for those units; a comparison image for every key that is a target (the five sheets are overviews and have none); Live mode shows the weather of the place the browser gives, and of a place found by Search, from the real sources; every unit has had its floor round "First look".
Review stop: no.

## Phase 5 · The whole product

Read first: `kit/09-QA-GAUNTLET.md`; `kit/05-ARCHITECTURE.md` (Hosting and the live address); `kit/spec/FILM.md` (The sky of the film; Joins that are not cuts); `kit/01-BRIEF.md` (Timing; The soundtrack).

Builds: one whole app with its film, no stand-in path left, sound finished. Films: cuts on the beat, continuity, one grade. Apps and games: one visitor pass on wide, phone and tablet; shipped size fits the host. Then the build freezes [quality-bar.md, rule 52].

- The app: one visitor's pass on the desktop, iPad and iPhone layouts, in Live mode against the real sources and in Showcase mode; a clean clone builds and `npm run hostcheck` is green.
- The film: the whole film recorded from the app with nothing standing in, mixed by `npm run mix`, with sync proven on the recording as the `beat-sync` skill does it. One instant and one sky from the first frame to the last (`kit/01-BRIEF.md`, Shot by shot, continuity rules).
- The one question of this gate, asked once on the `Decision needed:` line: the steps to connect his Vercel project to this repo, as exact steps in plain words (`kit/05-ARCHITECTURE.md`, Hosting and the live address). It holds the public address and nothing else. The build goes on.
- The recorded day of the film (planner's ruling, Dec 4, 2026). Among the recorded days that can play the Map, the build chooses the one the shot `tour:map` uses, judged on the look of the shot by `kit/07-QUALITY-BAR.md`, and writes its id to `film.realDataDay`. The status that first shows the shot on that day names the id and says why, with a still. It is not a question and nothing waits on Brandon for it; he can name another at any time. If no recorded day can play the Map at the freeze, the Fallback of `kit/spec/FILM.md`, The real-data line, holds: the Places screen on a recorded day, on the same bars with the same line.
- Said once more here, as an invitation: a look on a real iPhone and a real iPad.

Brandon receives: the whole film as the next numbered preview, with its music; the working address; the Vercel steps.
Gate: `npm run hostcheck` green on a clean clone; every machine check of `kit/07-QUALITY-BAR.md` green or logged; the floor rounds "The whole" and "Interface" logged; `film.realDataDay` written and the four tests of the real-data line (`kit/spec/FILM.md`, Tests the film adds) green or logged; freeze logged; the product opens from the deployed address.
Review stop: no.

## A review round

At a review stop, log Brandon's notes in his words as severe faults [quality-bar.md, rule 43]. Deliver a status listing them and the order of work; it is not a question. Work them, then re-deliver the review block with one line on what changed.

This project has no review stop. What Brandon writes in the chat at any time is handled the same way without one: his words are logged under "Notes from Brandon" and as severe faults where they name a fault, the step in hand is finished, his note is applied, and the next status shows the change (`AGENTS.md`, Showing the work).

## After the review

Log his approval in his words with the date, and his choices (the final resolution and the render host, another music file if he sends one, a probe result or a screenshot from his own phone, `Accepted by Brandon` for a unit), then carry on. A review item never causes a second stop; one not done is listed in the final block.

## Phase 6 · Quality finish and delivery

Read first: `kit/shared/HOUSE-RULES.md` (Resolution and rendering; File names; Portfolio Live link); `kit/shared/closing-blocks.md`; `kit/07-QUALITY-BAR.md`; `kit/09-QA-GAUNTLET.md`; the skill `film-finish`, loaded before any full render.

1. The quality team finishes on the frozen build; the last round, in motion, gives the final scores [quality-bar.md, rules 53, 18 to 27; HOUSE-RULES 3c]. For this project: it works on the frozen build for as long as quality hours remain. If the hours were used up before the freeze, the quality check has already gone to him (First making and the clock, above) and no clocked round is run here until he adds hours; the record round is a floor round and is run all the same.
2. Films: ask resolution and render host, check fine detail first [HOUSE-RULES 8 to 10], render With Prompt and Without Prompt, portfolio loop and screenshot [HOUSE-RULES 11 to 15].
3. Deploy, run the deploy check (HOUSE-RULES, Repos), open the live address signed out. Films: while the final film renders, make the public review page new from `review/`, final film on top (HOUSE-RULES, Portfolio Live link). For this project: the deploy is to the working address, and the working address is the one opened signed out; of the deploy check, the parts that need no Vercel project are run (the build with the Vercel ignore file applied, its folder rules starting with a slash), and reading Vercel's status waits for the Vercel pass. The public review page is built into a folder and opened from a local static server; the build does not publish it (`kit/05-ARCHITECTURE.md`, Hosting and the live address).
4. Run `kit/09-QA-GAUNTLET.md` and record the evidence. At most `work.gauntletPasses` full passes.
5. Write `README.md`: addresses, MacBook Pro render steps, deploy, credits. For this project the one address in it is the public one, once `host.public` holds it; until then the line reads "Live address: to come". It also carries the two sentences that say which frames of the film are real data, with the shot's time in the cut and the recorded day's date put in (`kit/spec/FILM.md`, The real-data line, under Said plainly outside the film).
6. Send the portfolio package (HOUSE-RULES, Portfolio Live link). Write `complete` under Build. For this project: the package's folder `portfolio/` is committed to `repo.soundRepo` beside the review page folder (step 10), because its film carries the music, and its files are attached in this chat as well. The review page's address in it reads "to come": the page is his to place. Where this chat has no way to write to the portfolio chat or to Partner, `AGENTS.md`, Waits, says what is done.

Project steps:

7. The resolution is asked once, with the render host, when the frozen film exists, with the hours and disk space each way: measured for the cloud, and for the MacBook Pro an estimate marked UNKNOWN until his machine has run the check that renders nothing (`AGENTS.md`, Never waiting on Brandon). Brandon, Dec 4, 2026, 4:23 PM MT: "I don't know if I'm going to export the final video at 1080 P or 4K. I'll let that chat know when we're closer to finishing." While he has not answered, every step that does not need the answer is done: the loop, its screenshot, the review page's source, the gauntlet on the app, `README.md`.
8. The Without Prompt cut is trimmed from the With Prompt picture, never rendered again, and proven frame for frame (`kit/01-BRIEF.md`, Deliverables).
9. The portfolio loop (`npm run loop`): the desktop Now screen with its interface, changing through the kinds of `loop.kinds`; `loop.seconds` seconds, which lies from `loop.minSeconds` to `loop.maxSeconds`, at `loop.fps` fps; `loop.width` px wide at 2:1; no sound; the frame after the last equals frame 0, proven by a frame difference; no larger than `loop.maxMb` MB (`kit/01-BRIEF.md`, The card). The portfolio screenshot is its first frame, taken from the same render.
10. The public review page is a folder for his own hosting, `review-page/`, built by `npm run review` from `review/`, with the Without Prompt cut on top and no other cut on it. Under the film it carries the same two sentences as `README.md` (step 5), with the time and the date put in. The build does not publish it. The folder is opened from a local static server with its film playing, and it is committed whole, with the page's copy of the film, to the private repo `repo.soundRepo`; the final message names that commit (`kit/05-ARCHITECTURE.md`, Hosting and the live address). Every published picture and video is checked for a maker's record before it goes out (`kit/06-ASSETS.md`).
11. If the Vercel steps of Phase 5 are not yet done by him, `BUILD COMPLETE` says "Vercel pass owed" and does not wait.
12. If he names the MacBook Pro for the final render (planner's ruling, Dec 4, 2026). The film is rendered on his machine by the Mac render handoff of the `film-finish` skill: a prompt for him to paste there, in two steps, first a check that renders nothing, then the render. The same steps are written in `README.md`. They clone `repo.soundRepo` beside the project, because the music is there. They make the With Prompt cut, trim the Without Prompt cut from it and prove the trim frame for frame, make the page's copy of the Without Prompt cut (step 10), name each file by `export.files`, and end with the render files deleted [HOUSE-RULES 9]. Before the handoff goes out, do every step that needs no final film. Then post one status that says the two cuts wait for his render and asks him to attach the page's copy with his machine's report; pause the wake-up and end the turn (`AGENTS.md`, Waits). When the report comes back in this chat, set the wake-up again and check the report's frame counts, lengths and sizes against the cut list. If the page's copy came with it, use it. If it did not, do not ask again: render the page's copy in the cloud at 1920x1080, which is the same frames at device scale 1. Then finish the review page folder, run "Scroll stop" and "Compression" on the page's copy and on the loop, and close with `BUILD COMPLETE`. In that block the sizes of the two cuts are STATED by his machine's report, not MEASURED here; the block says so, and says that no critic of the build saw the two files on his machine.

Brandon receives: his four deliverables, named by `export.files` (the With Prompt cut, the Without Prompt cut, the portfolio looping video, the portfolio screenshot); the working address, and the public one if his Vercel pass is done; the public review page as a folder, with the commit that holds it; `README.md`; the portfolio package.
Gate: final scores from the frozen build; gauntlet evidence; files delivered with measured sizes; the working address opened signed out; the review page folder opened from a local static server with its film playing.
Review stop: no.

## The numbered previews

Brandon, Dec 4, 2026, 4:23 PM MT: "It should put together a few low resolution videos for me pretty early on similar to the Galactic war where it gave me a video that had mission, textures and stuff and as we continued to build stuff out, it would fill in those gaps so pretty much by the end of the project. We had a full video done in tandem while we're building everything else I think that's a good way to approach it that way early on I could edit the video if needed and change some stuff around." (“mission, textures” is read as missing textures: planner's reading, Dec 4, 2026.)

Planner's ruling, Dec 4, 2026, on how that is done here:

- A preview is the whole film at `formats.preview`, on the music, named by `export.files.preview` and numbered from 01. Each is sent as a video file in a status. A part that is not built yet is shown as its stand-in with a small label, never left out, so the film is always whole.
- Preview 01: the animatic, Phase 1. Preview 02: the blockout recorded from the app, Phase 2.
- The real-data line stands in a preview only where the shot `tour:map` plays a recorded day (`kit/spec/FILM.md`, The real-data line). Preview 01 is laid from the approved pictures, which show the showcase day, so it never carries the line. From Preview 02 on, a preview whose shot has no recorded day to play leaves the line out, and the status that sends it says so in one line.
- From Phase 3 on, a new preview is made each time a part of the film loses its last stand-in, and at every phase gate. In working time, no more than `film.previewMaxGapHours` hours pass without one.
- A preview never holds the build: it renders detached while work goes on, and a status never waits for it.
- If he asks for a change to the film, it is a change to the cue sheet: apply it, draw the changed parts again, send the next number (`AGENTS.md`, Showing the work).
- The last preview before the final render is the frozen film at preview size. The final render is asked about only after he has had it.

## The floor rounds

A floor round is a judging round that happens whatever the quality clock says. It judges and logs. The fixing it leads to is quality work and runs on the clock. The rounds themselves are in `kit/07-QUALITY-BAR.md`, The critics.

- "R4 blockout", once, at the Phase 2 gate: layout, framing and timing only.
- "First look", once for each of the 41 units, when it first has no stand-in left: Match and Motion on its four stills and its clip. It gives the unit its first score.
- "The whole", once, at the Phase 5 gate, on the whole film and on a walk through the app.
- "Interface", once on each of the three layouts, at the Phase 5 gate.
- "Scroll stop" and "Compression", once each on the final encoded films and the loop, in Phase 6.
- The last judged round on the frozen build, in motion, unit by unit and the whole film [quality-bar.md, rule 53]. Its scores are the final scores.

## REVIEW

kit/shared/closing-blocks.md, REVIEW. Pictures: this project has no review stop. If Brandon's opener names one, show at it the three Now screens beside `desktop-01`, `ipad-01` and `iphone-01`, the newest numbered preview, and the lowest unit beside its picture.

## BUILD COMPLETE

kit/shared/closing-blocks.md, BUILD COMPLETE, with the frozen build's scores. Pictures: the three Now screens beside their approved pictures; the kinds of the loop (`loop.kinds`) on desktop; the Map, Storm and Places on one layout each; the desk frame beside `film-desk`; the portfolio screenshot. With them, the four files and the addresses.

## BUDGET REPORT

Only when a limit Brandon stated is reached (kit/shared/closing-blocks.md). Quality hours used up below 7 use the quality check instead.

## Extensions

kit/shared/closing-blocks.md, EXTENSION. Log each step number and push, so a later task resumes. Extension limit: none stated.
