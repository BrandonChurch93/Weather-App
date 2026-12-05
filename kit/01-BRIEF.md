# 01 · The brief: what is built and what Brandon receives

Project: Weather App.
Project type: app + film. A weather app that runs live in the browser, and a showcase film recorded from it frame by frame. Where a shared rule speaks of "interactive 3D piece + film", it applies here.

This file states what is built, what Brandon receives at the end, and how the film plays, cuts and sounds. The subject itself is in `kit/02-SUBJECT.md`. The detail is in `kit/spec/`: where this file and a spec file differ, the spec file wins.

## What it is

A weather app in which every screen is one living 3D picture. A large glass sculpture stands over dark, still water under a true sky, and the weather happens in it and around it: rain falls from a glass cloud and rings the water, lightning lights a storm cloud from inside, snow settles, a rainbow stands where a real one would. The words and numbers are set in type over the picture. It opens on Now, and from there reaches the night ahead, the week, five instruments (wind, humidity, pressure, sun, moon), a map of the country in cast glass with four layers, a storm seen from the ground with its warning, search, and saved places: 16 screens, each in three layouts (desktop, iPad, iPhone). It can be added to a phone's home screen and opens there like any app.

It runs on real data. In Live mode it shows the weather where the visitor is, from United States government sources that are free and need no key. In Showcase mode it shows one authored day (Denver, Thursday, June 18, 2026, 7:42 PM: light rain, a low sun, a rainbow in the east) and any of 25 kinds of weather on demand. The film, the approved pictures and every test use Showcase mode. One shot of the film plays a recorded day in that mode: real replies of the live sources, recorded by the build and played back byte for byte (`kit/spec/DATA.md`, 10.12 Recorded days). Over that shot, and nowhere else, the film says in one line that the data is real (The real-data line, below).

A showcase film is made from it, cut to the track Brandon accepted for it. A portfolio loop and its screenshot come from the same scenes.

Brandon, Dec 3, 2026: "weather app but not just like any I mean like the best weather app ever made unbelievable 3-D photo realistic fidelity... think of it like a glass cloud... Take everything to the absolutely extreme like this is an application of the future".

Brandon, Dec 3, 2026, 8:13 PM MT: "I'm in picturing something super premium with glass so I'd like to see a few differ views of that think like 3-D icons with super realistic beautiful weather happening like rain or rainbow or whatever else Apple weather, but 20 years from now".

Brandon, Dec 3, 2026 (setup): "I'm not super worried about being fast and speed. I'm more so worried about quality... the final deliverable is the video itself... People should think wow, you can make this on perplexity... everything has to be super high-end premium."

Brandon, Dec 4, 2026, 4:23 PM MT: "One thing that is not shown here is the animations essentially every 3-D object needs to be animated. That means lightning happening in a cloud or rain coming down and hitting the water and water droplet ripples are on the water and so on everything needs to be animated."

Brandon, Dec 4, 2026, 10:07 PM MT: "Not sure if I mentioned that, but we’re going to need an API for this weather app. It needs to actually work." And: "It also needs to be in real website that people can visit on my potfolio"

Planner's note, Dec 4, 2026: both were the plan already and stay as written. The API is the National Weather Service's, read from the visitor's browser with no key, beside a data repo that a scheduled job fills from NOAA's open data (`kit/spec/DATA.md`, 1.2, 2 and 6). The website is the app at its public address, his own Vercel project, and his portfolio links to it (`kit/05-ARCHITECTURE.md`, Hosting and the live address). The proof that it works is line P21 of `kit/09-QA-GAUNTLET.md`.

- Every film frame that shows the app is computed from the same scene the app draws. Nothing of the app is a screen recording, and nothing of the app is made by a video generation model. The street shots are the one stated exception, and only by the opener's Notes (`AGENTS.md`, The opener).
- Product modes: a live app (Live mode and Showcase mode), a showcase film, a portfolio loop.

## The idea

The weather itself is the interface. Nobody has to read a symbol: the screen is a piece of glass with the sky's own weather in it, at photographic quality, moving, and true to the place and the hour. The proof the project must land is one look at the Now screen in motion: a viewer should not be able to tell at first whether it is a film or an app, and then find that it is an app they can open.

The film's story is one sentence long. It starts to rain on someone who was not warned; they ask for their own weather app; the app shows the evening they are standing in and says a rainbow is coming; and it comes.

## The viewer

- Primary viewer of the film: someone scrolling Brandon's portfolio or a social feed on a phone, often with the sound off. Hook window: `film.hookSeconds` seconds.
- Primary user of the app: someone who opens the live address on a phone or a laptop and has never seen it. It must show them their own weather within the load budget (`perf`), and it must be beautiful before they touch anything.
- Secondary viewer: people at Perplexity and people looking at Brandon's work as a designer and engineer. They look for craft: glass that bends light, water that answers the rain, type that is set with care, motion with weight, and no part that looks unfinished.

## Rules for the opening

- Frame 0 of the body is already a finished picture: the street in low gold evening light, wet, the walker seen from behind (`kit/spec/FILM.md`, Part 1). No fade in and no title card.
- Something visibly moves or changes inside the first `film.hookSeconds` seconds: the first drops land.
- Prompt opening (`With Prompt` cut): yes. See `kit/03-METHOD.md`, The prompt opening, and `kit/shared/openers.md`, Showcase film. Exact prompt text, Brandon, Dec 3, 2026, 10:50 PM MT: "Perplexity……… please make me my own weather app". The characters are in `film.promptText`: the word, three ellipsis characters, a space, the rest; 47 characters. His words on it: "the prompt is something that lies kinda into a frustration" (read as "ties into": planner's reading). It cuts hard to frame 0 of the body without re-timing the body.

## Shot by shot

The film has ten parts. The table gives each part's place on the map of the track (`cut/MAP.json`). The shots inside each part, with every cue, are in `kit/spec/FILM.md` and `cut/cues.json`.

| Part | Bars | Kind | What happens | Approved key(s) |
| --- | --- | --- | --- | --- |
| `prompt` (With Prompt cut only) | Before the music | Stage | The prompt is typed, sent, and a short build screen runs | None |
| `street` | 1 to 4 | Street | A city street in low evening sun. A walker seen from behind. The first drops land on bar 2 and the rain comes on | None. Working picture: the street stills |
| `home` | 5 to 8 | Street and stage | The phone comes up. An ordinary home screen, and one icon that is not ordinary. The thumb presses it on bar 8 beat 3, two beats before the beat enters | None. Working picture: the home screen |
| `opens` | 9 to 11 | Interface, iPhone | The beat enters and the app opens in the hand: the glass cloud forms, the rain starts, the numbers arrive, and on bar 11 the rainbow shoots out of the cloud | `iphone-01` |
| `hand` | 12 to 15 | Interface, iPhone | Closer on the phone. The thumb turns the hours on the ring: the sky follows into the night, comes back to now, and the bow shoots out again, small. Then the camera goes into the screen | `iphone-01` |
| `sizes` | 16 to 18 | Interface, all three | The frame widens from phone to iPad to desktop while the rain keeps falling. Desktop arrives on the first beat of bar 17, the drop | `ipad-01`, `desktop-01` |
| `tour` | 19 to 24 | Interface, iPad and desktop | Three screens, two bars each: the night ahead on iPad, the week on desktop with Monday's storm, and the country in cast glass playing a recorded day of real data, with the real-data line over it | `ipad-02`, `desktop-03`, `desktop-09` (the look of the Map; its weather is the recorded day's) |
| `desk` | 25 to 32 | Desk | The drums go out. A dark room, three devices, one sky on all of them: a clear night, the northern lights, then a gathering storm. On the one hit of bar 29, lightning in all three clouds lights the room. Then the camera dives into the monitor | `film-desk` |
| `closeups` | 33 to 45 | Clean | The full beat returns. No interface. The camera is a hand's width from the glass, one kind of weather a bar, and four in the one fast run of bar 40. In bar 43 the rainbow shoots out of the cloud, seen close, and the frame pulls back while the interface folds in: desktop, iPad, iPhone | `showcase-<kind>` for each kind shown |
| `return` | 46 and the ring-out | Street | The last kick. The phone in the hand again, then lowered. The rainbow stands over the street where the app said it would. Hold | None |

- Shortest shot: `film.minShotBeats` beats, except in the one fast run (bar 40), where a shot is 1 beat. Maximum shots: `film.maxShots`.
- Continuity rules. One instant: outside the close-ups, the desk's changes of kind and the recorded-day shot, every screen shows the moment (`showcase.moment`) unless a cue moves the hour, and the phone's own clock agrees. One sky: the sun is behind the walker, the bow is ahead, and the app's bow stands in the same quarter of the sky as the street's (`kit/spec/FILM.md`, The sky of the film). The weather never stops for a change of size, screen, place or kind (`kit/spec/MOTION.md`, law M11). The rain that starts in `street` has thinned to rain with sun by `return`.

## Timing

- Length of the body: `film.bodySeconds` seconds, the length of the track, used whole, at `film.fps` fps. The With Prompt cut adds the prompt opening in front. It is the track that sets the length: if the track changes, the length follows (`kit/spec/FILM.md`, If the track changes).
- The map of the music is `cut/MAP.json`. It drives every cut and event. The cue sheet is `cut/cues.json`, written in bars and beats. `npm run cut` compiles it into `cut/CUTLIST.json` (by frame) and `cut/CUES.md` (in words), and stops if a cue names a hit the map does not have. No cue is written in seconds, except in the ring-out after the last bar, where the music has no bar to count.
- Fixed cuts and events: the nine cues marked `fixed` in `cut/cues.json`. They are the thumb's press on bar 8 beat 3, two beats before the beat enters (`home:tap`); the app arriving on the first beat of bar 9, where the beat enters (`opens:arrive`); the phone's pane as the whole frame on the first beat of bar 16, where the roll starts (`sizes:phone`); desktop arriving on the first beat of bar 17, the drop (`sizes:desktop`); the dark room on the first beat of bar 25, where the drums go out (`desk:dark`); the lightning on the one hit of the break, bar 29 (`desk:strike`); the dive into the monitor from the first beat of bar 31, in the near silence (`desk:dive`); the first close-up on the first beat of bar 33, where the full beat returns (`closeups:first`); and the phone in the hand on the last kick, bar 46 (`return:hand`).
- Animations on the music. Brandon, Dec 4, 2026, 9:56 PM MT: "We could also time some of the animations to the music. I think that would be cool. Like, I don’t know if you’re planning to have an animation of like the rainbow shooting out of the cloud, but that would be really cool. You could definitely get creative with it."
- What follows from those words is the planner's reading (Dec 4, 2026). The cue sheet carries animation cues beside the cuts: every bar from 9 to 45 has at least one. The rainbow arrives by shooting out of the cloud (the event `bow.shoot`, `kit/spec/MOTION.md`, 3.6), as a set piece twice: on bar 11 in the hand and on bar 43 seen close. The animations are the app's own; the film fires them on a beat and adds none (`kit/spec/FILM.md`, Animations on the music).
- Cut tolerance: a cut lands on the frame of its hit or the frame before, never the frame after (`beat-sync`, cutting rules). Hard cuts only between shots of the film. Inside the app nothing is a hard cut (law M11). The other exceptions are listed in `kit/spec/FILM.md`, Joins that are not cuts.
- Fitting priorities, highest first: the fixed cues land on their hits; each part shows what `kit/spec/FILM.md` says it must; nothing of the app is on screen for less time than it takes to read; the shares between the parts.

## The real-data line

Brandon, Dec 4, 2026, 10:07 PM MT: "One more thing regarding the video: at some point on screen it would be nice to have some text to convey to the user that this is actual real data that’s being fed via an API"

Brandon, Dec 4, 2026, 10:22 PM MT: "I don’t think we need to have a stamp of like when it was recorded. I understand you’re trying to put proof there, but I think you would just get in the way of the application. People will read that and automatically know that it’s accurate at the time"

- What follows from those words is the planner's ruling (Dec 4, 2026); the whole of it is in `kit/spec/FILM.md`, The real-data line. One line of text, `film.realDataLine`, stands alone on the shot `film.realDataShot`: the Map of the country, bars 23 and 24, for 7 beats. Nothing is written under it or beside it, and the film shows no date or hour of the recording.
- That shot plays a recorded day (`kit/spec/DATA.md`, 10.12 Recorded days): the replies of the live sources, recorded by the build and played back byte for byte. The line never stands over the showcase day. Reason: the showcase day is authored, and a line that says real data over authored weather would be false. Fallback: `kit/spec/FILM.md`, The real-data line, names it.
- It is the film's own text, drawn by the film's layer, in both cuts. It is not in the app, not in the loop and not in the loop's screenshot.

## The camera

- In the app, live: the picture is still enough to read. The camera does not travel. It breathes: a slow drift of a few millimetres, and a small answer to the pointer or to the tilt of a phone (`kit/spec/MOTION.md`, The camera). A change of screen is a move of the camera through one world, not a cut (law M11).
- In the film, interface shots: the app is shown as it is, at one of its three sizes, pixel for pixel, with the film's pointer or touch marks driven from the cue sheet. The frame may move over it slowly (a push, a slide). It never shakes.
- In the film, clean shots: the film camera, with the weight of a real one. Slow pushes and arcs on a long lens, shallow focus, one move per shot, always started before the cut and still moving after it. No whip pans, no speed ramps, no shake, no lens dirt.
- The camera moves between hits and arrives on them (`beat-sync`, cutting rules).
- The Builder writes `cut/SHOTS.md` with lens, move, framing and focus for every shot.

## The soundtrack

- See `kit/shared/HOUSE-RULES.md`, Music and sound.
- See `kit/shared/HOUSE-RULES.md`, Voiceover. This film has no voice, so it has no spoken words to show.
- Music source: the track made for this film in the planning chat with ElevenLabs, on Brandon's word, and accepted by him (`music.file`, hash `music.sha256`; where it came from is in `kit/06-ASSETS.md`, Music and sounds). His words, Dec 4, 2026, 4:23 PM MT: "Things should happen on beats to the music so it feels like one cohesive piece. I think I have a skill for that." Dec 4, 2026, 8:00 PM MT: "Make the track and share it here in the chat and will review it together." Dec 4, 2026, 9:41 PM MT: "This song is perfect! My only worry is it is a bit long, a minute and 50 seconds is pretty long for a showcase, though I’m not opposed to it. I just don’t want the demo showcase to be repetitive or boring. Period. What do you think?"
- The planner answered: keep the whole track, with two rules against repetition (`kit/spec/FILM.md`, What keeps the film from dragging) and one named shorter cut that is made only if he asks (`kit/spec/FILM.md`, If he asks for a shorter film). Brandon, Dec 4, 2026, 9:57 PM MT: "Sounds good to me." So the track is chosen, and the film is the whole of it, from its first sample to the end of its ring-out, with no rearrangement (`music.arrangement`). The file he supplied earlier that day is not used. If he sends another file, it replaces this one: `kit/spec/FILM.md`, If the track changes.
- Sound effects and ambience: none. Music only.
- ElevenLabs credit budget for the build: `elevenlabs.cap`, which is 0. The track is finished and its credits were spent in the planning chat. The build makes no music, no sound and no ElevenLabs call (`kit/shared/HOUSE-RULES.md`, rule 17).
- Mix: deterministic offline mix from `cut/CUTLIST.json` (`npm run mix`): the music alone, whole, at `audio.sampleRate` Hz, brought to `audio.loudnessLufs` LUFS by one gain with the true peak under `audio.truePeakDb` dB, and no other processing. It is joined to the finished silent picture, so a sound change never draws a frame again. Every frame reads with the sound off.

## Deliverables

- See `kit/shared/HOUSE-RULES.md`, File names.
- See `kit/shared/HOUSE-RULES.md`, Resolution and rendering (ask Brandon before final render: 4K only, 1080p only, or both with 1080p for the portfolio; MacBook Pro local render fits in about 150 GB free and deletes render files afterward [HOUSE-RULES.md, 8 to 9]).
- See `kit/shared/HOUSE-RULES.md`, Portfolio Live link.

Brandon receives at the end his four deliverables. His words, Dec 4, 2026, 4:23 PM MT: "There will be four final deliverables, two videos, one with the prompt and one without" and "A looping 6 to 9 second video for my portfolio" and "And then I need a screenshot starting at the beginning of that looping video for my portfolio as well".

1. The film, With Prompt cut: `export.files.withPrompt`.
2. The film, Without Prompt cut: `export.files.withoutPrompt`. Trimmed from the With Prompt picture, never rendered again, and proven frame for frame.
3. The portfolio looping video: `export.files.loop` (The card, below).
4. The portfolio screenshot: `export.files.loopStill`, the first frame of that loop.

With them, not counted among his four. Items 6 and 7 are as the house rules ask of every project of this kind (planner's reading, Dec 4, 2026). Item 5 is also his own word of Dec 4, 2026, 10:07 PM MT (What it is, above):

5. The app as a real website at its live address, working on the live API (`kit/05-ARCHITECTURE.md`, Hosting and the live address). On the portfolio its link reads "View it live".
6. The public review page of the film, as a folder ready for his own hosting, with the Without Prompt cut at the top. It says in two sentences that the film's weather is a showcase day and which shot plays real recorded data (`kit/spec/FILM.md`, The real-data line). On the portfolio its link reads "How it's made".
7. The portfolio package (`film-finish`, portfolio package) and `README.md`.

The resolution of 1 and 2 is his to name before the final render. His words, Dec 4, 2026, 4:23 PM MT: "I don't know if I'm going to export the final video at 1080 P or 4K. I'll let that chat know when we're closer to finishing."

## The card (portfolio card)

See `kit/shared/HOUSE-RULES.md`, File names (portfolio files).

Brandon, Dec 4, 2026, 4:23 PM MT: "A looping 6 to 9 second video for my portfolio I'd probably like one that's similar to the desktop builder that goes through different screens or different 3-D objects like let's think of the desktop view where is switching between different weather conditions I think that would be really cool".

- What it shows (planner's reading of those words, Dec 4, 2026): the desktop Now screen, with its interface, changing from one kind of weather to the next (`loop.kinds`) and back to the first. His `film-finish` skill says a card loop shows the subject and not the interface; his words for this project name the desktop view, so here the interface is in. `loop.interface` holds the choice, so that the same loop can be drawn without it if he asks.
- Length and format: `loop.seconds` seconds (inside his 6 to 9) at `loop.fps` fps, no sound, no text beyond the app's own.
- How it is drawn (planner's ruling, Dec 4, 2026; starting numbers, open to tuning as the last section says): like a film of 8 bars of `loop.barSeconds` seconds each. Eight bars is one schedule (`kit/spec/MOTION.md`, law M5), so with events on the picture closes. Each kind of `loop.kinds` has 2 bars: it holds for 1 bar, then changes to the next over 1 bar by the kind-to-kind move (`kit/spec/MOTION.md`, 9.3). The first kind is `rainbow`, so the card's still is the approved Now picture. The last change lands back on `rainbow`, so the bow shoots out of the cloud on beat 3 of the last bar, lands on beat 4 and is at rest on frame 0 (`kit/spec/MOTION.md`, 3.6, Events). One lightning strike is cued in the hold of `thunderstorm`.
- Source: a seamless loop drawn for the purpose, where the frame after the last equals frame 0. It is not cut from the film. Every motion in it repeats a whole number of times in `loop.seconds` (`kit/spec/MOTION.md`, law M5), and the last change of kind lands back on the first kind. Planner's ruling, Dec 4, 2026: the loop is drawn as a ring. Frame n and frame n plus the loop's frame count are the same call, so frame 0 is the frame the last change of kind leaves behind, and the card's still is judged as that frame. Reason: a frame 0 drawn as a settled hold would not equal the frame after the last, which comes 2 beats after the rain starts again. Fallback: none needed. Proof: the difference between the frame after the last and frame 0 is zero.
- Framing: drawn at 2:1, so nothing is cropped away. The app lays itself out for a 2:1 frame as it does for any desktop frame.
- Web copy: `loop.width` px wide, under `loop.maxMb` MB, plus frame 0 as the card still. The still is the loop's own decoded frame 0, not a frame of the film.
- It is shown to Brandon early, as a preview, as soon as the kinds of `loop.kinds` exist (`kit/08-BUILD-ORDER.md`, Phase 4). It is not asked about.

## Not in this project

- No voice, no narrator, no captions, no sound effects, no sound in the app. The film's only sound is the track, and the build makes no sound of its own.
- No title card, end card, logo or label in the film. The only words are the app's own, the typed prompt and the one real-data line (The real-data line, above).
- No real company's mark: not on the home screen, not on the devices, not in the app.
- No frame of the app from a video model or a screen recording. No person drawn in 3D.
- No account, no sign-in, no server of ours, no key, no paid service, no advertising, no tracking of visitors.
- No weather outside the United States in Live mode: the sources cover the United States. Brandon, Dec 3, 2026, on the map: "they would have a super high Rez map of the United States". Keeping Live mode to the United States is the planner's ruling, Dec 4, 2026. Reason: the free sources end there. Fallback: a place outside it is answered plainly (`kit/spec/DATA.md`, Outside the coverage).
- No air quality, pollen or UV page in this version (`kit/spec/SCREENS.md`, Not in this version). No notifications. No widgets. No settings page beyond what `kit/spec/SCREENS.md` lists. No units other than United States units.
- No light theme. The app is one look.
- No vertical cut of the film unless Brandon asks.

## What the Builder may tune

- Open to tuning: camera numbers, easing, shot holds, every cue that is not marked `fixed` (inside the limits of `kit/spec/FILM.md`, The cues the builder may move), which kinds appear in the close-ups and in what order, which hour the thumb turns to, which recorded day the real-data shot plays, the kinds of the portfolio loop and its length inside 6 to 9 seconds, how a transition between kinds is drawn.
- Not open to tuning: the order of the ten parts, the rules for the opening, the fixed cues, the exact prompt text, the words of the real-data line and that it stands only over a recorded day, that the app in the film is the real app, the words and numbers of the screens, and anything Brandon says in the chat.
- Brandon's words on the previews, Dec 4, 2026, 4:23 PM MT: "early on I could edit the video if needed and change some stuff around." When he does, his change is applied to `cut/cues.json` and wins over every line above.
- Log every tuning decision in `kit/PROGRESS.md`.
