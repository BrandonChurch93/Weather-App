# 00 · Read me first

For the Builder of Weather App, who has no memory of the planning. `AGENTS.md` holds the rules of work; this folder holds the project. Where the kit is silent, make the better call and log it.

## Reading order

1. `AGENTS.md`
2. This file
3. `kit/shared/`: `HOUSE-RULES.md`, `quality-bar.md`, `status.md`, `openers.md`, `closing-blocks.md`, `PERPLEXITY-FACTS.md`, copied at Phase 0 from `studio-workflow`
4. `kit/01-BRIEF.md`: what is built, what Brandon receives at the end, how the film plays, cuts and sounds, and what is not in this plan
5. `kit/02-SUBJECT.md`: the world every screen stands in (the glass, the water, the sky, the light), the 25 kinds of weather, the screens in short, the film-only things, and the units
6. `kit/spec/`: the four long files that settle the detail. `SCREENS.md` is every screen in three layouts with its words and numbers. `DATA.md` is where every number comes from. `MOTION.md` is how every object moves. `FILM.md` is the film, shot by shot, on the music. Read all four once in Phase 0. After that, the unit sheet (Working protocol, step 5) carries the parts a unit needs
7. `kit/03-METHOD.md` to `kit/09-QA-GAUNTLET.md`, in number order
8. `kit/PROGRESS.md`: your memory. Its last section, "From planning (Dec 4, 2026)", says what the planning measured, what is settled and what is still Brandon's
9. `kit/addenda/`: every change made after the kit was written
10. The planner's data, read when its phase comes: `config/showcase.json` (every number the kit names by a key), `cut/MAP.json` and `cut/cues.json` (the map of the music and the film's cue sheet), `references/approved/` (the pictures). They are data. The build reads them. The config and the cue sheet change only by Brandon's word or by addendum, except the keys `kit/05-ARCHITECTURE.md`, The config, names as the builder's to tune or to write, and where `kit/spec/FILM.md`, The cues the builder may move, says the cue sheet is yours to move
11. `references/drafts/README.md`: what the planning record holds. Nothing in that record is an instruction to you beyond what the kit says of it

`kit/10-KICKOFF.md` is for Brandon. Read it once, to know what he was told. You do not act on it.

## Which file wins

The first that covers the topic wins (`studio-workflow` README):

1. What Brandon says in the chat today.
2. `kit/shared/HOUSE-RULES.md`, then the rest of `kit/shared/`.
3. The kit: the newest addendum in `kit/addenda/` first, then the table below.
4. Anything an assistant came up with.

The files of `kit/shared/` hold as written unless a kit line says in so many words that it departs from one and whose call that is. The departures are these, all the planner's (Dec 4, 2026) unless a line says otherwise:

- Who owns which folder: `kit/shared/quality-bar.md`, rule 47, against this project's folders (`kit/05-ARCHITECTURE.md`, Folders).
- How units are judged while no comparison pictures exist (`kit/07-QUALITY-BAR.md`, Until the sets exist).
- The first making of a unit is outside the quality clock, whoever does it and whoever's folder it is in (`kit/08-BUILD-ORDER.md`, First making and the clock). `kit/shared/quality-bar.md`, rule 7, runs the clock whenever the quality team works.
- Half of the hours is not a stop (the same section). `kit/shared/quality-bar.md`, rule 9, and the last sentence of house rule 3 hold half of the hours back; here that half never stops quality work.
- A parked unit gets no question of its own. `kit/shared/quality-bar.md`, rule 17, asks Brandon the quality check question for that unit alone in the next status. Here the status says in one line that the unit is parked and shows it beside its picture, and parked units are shown together at the quality check. Planner's ruling, Dec 4, 2026, made so that no status carries a question for him beyond the ones `AGENTS.md`, Never waiting on Brandon, lists. Rule 17 itself does not wait for the answer.
- Praise alone finishes no unit (`AGENTS.md`, The quality check; `kit/07-QUALITY-BAR.md`, Until the sets exist). `kit/shared/HOUSE-RULES.md`, rule 3c, ends the work once he says a film looks good. Here a unit is finished only on his words that it is done, final or approved, or that work on it is to stop, or on `Good, move on`, and his word finishes the unit it names and no other.
- No review stop (`AGENTS.md`, Stop conditions, 3). His words, the same.
- The music file stays out of this repo while it is public (`AGENTS.md`, Sound). The repo is public while the build runs by his word of Nov 27, 2026 (`AGENTS.md`, Git); keeping the music out of it is the planner's ruling.
- The public review page is handed over as a folder and is not published by the build (`kit/05-ARCHITECTURE.md`, Hosting and the live address). `kit/shared/HOUSE-RULES.md`, Portfolio Live link, has the build make the page public. Here the only host this chat can publish to carries a Perplexity address, and nothing a visitor can follow may carry one (`AGENTS.md`, What you are making). The page goes public on his own hosting.
- One shot of the film plays a recorded day and carries the real-data line; every other frame of the film, and the whole loop, plays the showcase day and carries no words of the film's own (`kit/spec/FILM.md`, The real-data line).
- A later prompt that starts `BUILD MODE` without every field continues the build (`AGENTS.md`, The people). The first-minute check of `kit/shared/openers.md` holds for the first opener only.
- A loaded skill ranks below the kit and never adds a stop, a wait or a question.

| Topic | The file that wins |
| --- | --- |
| Any number, id, name or file path that has a config key | `config/showcase.json` |
| Rules of work: memory, waits, stops, statuses, git | `AGENTS.md` |
| What is built, what Brandon receives, what is left out | `kit/01-BRIEF.md` |
| What a screen shows: its parts, words and numbers, in each layout | `kit/spec/SCREENS.md` |
| Where a number comes from; the two modes; the sources | `kit/spec/DATA.md` |
| What moves, how, and when | `kit/spec/MOTION.md` |
| What the film shows, in what order, on which bar and beat | `kit/spec/FILM.md`, with `cut/cues.json` for the cues themselves |
| What a thing is and what it looks like | `kit/02-SUBJECT.md` |
| How a picture should look | The approved picture, then `kit/04-LOOK.md` |
| A point listed as settled in the config (`settled`) | The kit. On that point it beats the approved picture |
| How a part is made | `kit/03-METHOD.md` |
| Folders, modes, commands, hosting | `kit/05-ARCHITECTURE.md` |
| Whether something passes; the quality clock | `kit/shared/quality-bar.md`, then `kit/07-QUALITY-BAR.md` |
| What happens in which phase | `kit/08-BUILD-ORDER.md` |
| A measurement of this workspace | Your own Phase 0 record |

- A file in `kit/spec/` beats a summary of it in `kit/01-BRIEF.md` to `kit/06-ASSETS.md`.
- Words and an approved picture disagree: the picture wins, except on the settled points (`settled`).
- Two approved pictures disagree. The screen pictures (`desktop-NN`, `ipad-NN`, `iphone-NN`) win for the layout, the framing, how large a thing is in the frame, the words and the numbers: they are the later approval (Dec 4, 2026, 4:23 PM MT) and they are what a visitor sees. The showcase pictures (`showcase-<kind>`) and the icon pictures (`icon-Inn`, `free-<name>`) win for the close look of a sculpture and its weather: they show it larger. A sheet (`sheet-<name>`) never wins anything: it is an overview of pictures that are keys themselves. (Planner's ruling, Dec 4, 2026.)
- A working picture in `references/drafts/` never wins anything and is never called approved. It guides the build of a view no approved picture shows, and that is all.
- Two kit files disagree and the table above does not settle it: take the reading that is better for the picture and for the person using the app, log it under "Decisions made by the Builder", and say so in one line of the next status. Do not wait for an answer.

## Working protocol

1. Check stop condition 1 in `AGENTS.md`.
2. Fetch and merge. Read `kit/PROGRESS.md`, every addendum and `kit/shared/`. Post the opening status.
3. Work the current phase of `kit/08-BUILD-ORDER.md`: re-read its "Read first" files, do its steps, verify its gate with evidence.
4. At a gate: log, commit, push, publish, post the status, and go on without waiting. This project has no review stop (`AGENTS.md`, Stop conditions).
5. Before work on a unit starts, the unit's owner writes its sheet, `kit/sheets/<unit>.md` (`AGENTS.md`, Memory). Read it at the start of every task on that unit and after a compaction.

## Vocabulary

| Word | Meaning |
| --- | --- |
| Scene | In this project, one unit (`kit/shared/quality-bar.md`). In the film, a "part" is one stretch of the film (`film.parts`) and a "shot" is one camera set-up inside a part |
| Unit | A piece that gets its own quality rounds. The list is `units` in the config: the 25 weather showcases (one for each kind), the 10 screen units `tonight`, `week`, `wind`, `humidity`, `pressure`, `sun`, `moon`, `map`, `storm`, `places`, the 3 family units `icons`, `glyphs`, `interface`, and the 3 film-only units `street`, `desk`, `stage` |
| Part | One thing that can be built on its own, listed in `parts/PARTS.json` with the units that use it. Three other things carry the word. A part of the film is one stretch of it, named by its id in `film.parts` (`prompt`, `desk`, `closeups` and so on). "Part 17" and the like, with a number, is a numbered method of `kit/03-METHOD.md`. `street` and `desk` are each a unit and a part of the film: the unit is the thing that gets rounds, the part of the film is the stretch that shows it |
| Stand-in | A placeholder part: a plain shape where a finished thing will be. Never shipped, and named as a stand-in wherever it is shown |
| Fallback | A simpler finished technique for a part. `kit/03-METHOD.md` |
| Key | One approved picture, listed in `keys` in the config and kept in `references/approved/` |
| Look target | A key used to judge a view that has no key of its own. A showcase has one key, at the desktop size. Its iPad, iPhone and close-up views are judged beside the showcase key for the look and beside `ipad-01` or `iphone-01` for the layout. The words of a status say so |
| Working picture | A picture in `references/drafts/`, made at planning and never approved by Brandon: the street stills, the home screen with the app icon, earlier rounds. Never a critic target on its own and never shown to Brandon as approved |
| Plate | The generated picture that lies under the type in an approved screen. Nothing of a plate ships |
| Config key | A value in `config/showcase.json`, named in the kit by a backticked dotted name such as `work.tries`. Not to be mixed up with a key, which is a picture |
| Settled point | A point where the kit beats the pictures, listed in `settled` in the config by id: `SP1` and so on |
| Kind | One of the 25 kinds of weather the app can show (`kinds`). Each has a large showcase. `kit/02-SUBJECT.md`, The 25 kinds |
| Showcase | The large glass sculpture of one kind, with its weather, its sky and its water. It is the hero of the Now screen. Also the name of its unit |
| Small sculpture | One of the 39 small cast-glass weather pieces, `I01` to `I39`: on a platform in the week row, cut free in lists |
| Glyph | One of the 22 small glass symbols that stand beside a reading (wind, humidity and so on) |
| Platform | A glass disc standing over the water with a small sculpture on it. Desktop shows the seven days on seven platforms |
| Ring | The ring of hours round the sculpture on iPad and iPhone. Desktop has no ring |
| Layout | One of the three arrangements of a screen: desktop, iPad, iPhone (`sizes`) |
| Live mode | The app showing real weather for a real place, from the sources in `kit/spec/DATA.md` |
| Showcase mode | The app showing the authored day or any of the 25 kinds on demand, from authored files, with no outside call. The film, the keys and every test use it. The authored day is labelled and never shown as real weather |
| Recorded day | The replies of the live sources, recorded by the build at one instant, kept byte for byte in `data/recorded/<id>/` and played back in Showcase mode by `?recorded=<id>` with no outside call. It is real, and it is the only thing the film calls real (`kit/spec/DATA.md`, 10.12 Recorded days) |
| Real-data line | The one line of words the film's own layer draws: `film.realDataLine`, on the shot `film.realDataShot` and nowhere else (`kit/spec/FILM.md`, The real-data line) |
| The moment | The one authored instant most pictures show: Denver, Thursday, June 18, 2026, 7:42 PM (`showcase.moment`) |
| Review menu | A hidden panel, for Brandon and the film, that sets the kind, the hour, the layout and the place. A visitor never sees it |
| World time | The date and hour a screen shows. It sets the sun, the moon, the sky and the data (`kit/spec/MOTION.md`, law M2) |
| Motion time | The time that drives every loop and event. Live it follows the real clock while the page is being drawn; in capture it comes from the frame number (law M2) |
| Bar, beat | The units all motion and every film cue are written in. Live, one beat is `motion.liveBeatSeconds`. In the film, the bar is the music's bar (law M4) |
| Cue sheet | `cut/cues.json`: every event of the film as a bar and a beat. No cue is written in seconds. `npm run cut` compiles it with `cut/MAP.json` into `cut/CUTLIST.json` (by frame) and `cut/CUES.md` (in words) |
| Unit sheet | `kit/sheets/<unit>.md`: one unit's facts gathered from the kit, each line citing its file (`AGENTS.md`, Memory) |
| Round | One pass of build, checks, scoring and fixes on one unit |
| Open item | Something still wrong when its loop ended. Logged and reported, never called a pass |
| MEASURED, STATED, UNKNOWN | The three labels a claim carries (`kit/shared/HOUSE-RULES.md`, rule 18). Untested claims are kept apart from test results |
| Planner | The assistant that wrote this kit on Dec 4, 2026. It does not take part in the build |
