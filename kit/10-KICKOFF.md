# 10 · Kickoff

For Brandon. The Builder does not act on this file.

You approved the pictures on Dec 4, 2026 (12:56 PM and 4:23 PM MT) and asked for the plan and an opening prompt. This build makes the app, the film in two cuts, the portfolio loop and its screenshot. It has no review stop and does not stop on its own. Your words, Dec 4, 2026, 9:57 PM MT: "There should be no stopping in that chat. It should build the whole thing in one shot and needs to send me screenshots along the way so that I can review its progress and tackle any drift that happens." So every status carries the newest screenshots, and what you write in the chat about drift is applied while the work goes on. It asks you three things, once each: the steps to connect Vercel, the final resolution with the render host, and your answer at the quality check, which is expected (item 8 below). A major change to the look comes to you first if one ever arises, with a picture, and the rest of the work carries on. Your words (setup form, Dec 3, 2026): "if something huge comes up that changes a major part of the visual side of the application that needs to come to me and get approval first".

## Before you start

1. Check that GitHub is connected in Computer. Nothing else is needed.
2. Attach: nothing. The track is made and accepted. It was made in the planning chat on your word (Dec 4, 2026, 8:00 PM MT: "Sure go ahead and do that. Make the track and share it here in the chat and will review it together.") and you accepted it (Dec 4, 2026, 9:41 PM MT: "This song is perfect!"). It is 1 minute 50 seconds long, at 105 beats a minute: 46 bars and a ring-out. The film uses the whole of it (`kit/spec/FILM.md`, What Brandon said). The file is `Weather App - Track - 1m50s.wav` in your private repo `Weather-App-Sound`. The build makes no music. The pictures and the plan are in the `Weather-App` repo.

## Start the build

Paste this (the `BUILD MODE` opener from `kit/shared/openers.md`).

```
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

The last two sentences of the Notes line are permissions. Delete either sentence before you paste and the build takes the path the kit names for that case: without the first, the weather job lives in the app's own repo; without the second, the street is told with the phone alone. The data repo, if you allow it, has to stay public after the build for as long as the live app is up, because the app reads it.

## What you will see, in order

1. A first status with your approved pictures attached. Soon after it, a still of the test scene on the three sizes and a working address you can open on your phone. From then on every status carries that address and the newest screenshots.
2. Preview 01: the approved pictures laid on the music by the cue sheet, as a video file. With it, the app's skeleton at the working address.
3. Preview 02: the whole film as a blockout recorded from the app, on the music. Every screen can be walked at the working address on stand-ins.
4. The look sample: the Now screen in rain with the bow, beside your three approved Now pictures.
5. Each of the other 40 units beside its approved picture as it lands, a new numbered preview each time a part of the film loses its last stand-in, and the first preview of the portfolio loop.
6. The whole film with nothing standing in, and the steps to connect Vercel.
7. One question: the final resolution and where to render, with the hours and disk space each way: measured for the cloud, and for your MacBook Pro an estimate until it has run the check that renders nothing.
8. `QUALITY CHECK`, expected when the 36 quality hours are used up, if any unit is under the minimum of 7. Expect it: the pictures that could give a 7 do not exist yet, so no number can pass, and it comes unless you have already accepted every unit. The final render and the end of the build wait for your answer (If you get a QUALITY CHECK, below).
9. `BUILD COMPLETE`, with every delivered file listed.

Two things in the film are new since the pictures:

- One line of text stands on the map shot, "Real data from the National Weather Service API and NOAA", over real replies recorded during the build (`kit/spec/FILM.md`, The real-data line). The wording of the line is the planner's.
- The rainbow shoots out of the cloud on the music (`kit/spec/FILM.md`, Animations on the music). Your words, Dec 4, 2026, 9:56 PM MT: "We could also time some of the animations to the music. I think that would be cool. Like, I don’t know if you’re planning to have an animation of like the rainbow shooting out of the cloud, but that would be really cool."

## Steering while it runs

- Write in that chat in plain words; the Builder applies it and carries on.
- A change to the film is a change to the cue sheet. Say what you want moved and the next numbered preview shows it.
- For anything bigger, or to differ from an approved picture on purpose, ask the planner (API Projects Manager) for an addendum.
- The plan settles 35 places where the build will differ from a picture you approved, each with its reason (`kit/06-ASSETS.md`, Settled differences). They are the planner's rulings, not yours. To strike one, name it in the chat in one line.
- When you say a unit is done, final or approved, or tell the build to stop working on it, that unit is final and no more quality work is done on it. Praise alone is logged and the unit stays in quality work. This is the planner's ruling (Dec 4, 2026). It departs from `kit/shared/HOUSE-RULES.md`, rule 3c, which ends the work once you say a film looks good.

## The review stop

None. Your words, Dec 4, 2026, 4:23 PM MT: "They should not be constantly blocked waiting for my decision."

## The limits you have

| What | Value | Config key |
| --- | --- | --- |
| Quality hours | 36 | `quality.hours` |
| Quality aim and minimum | 9 and 7 [HOUSE-RULES.md rule 3] | `quality.aim`, `quality.minimum` |
| ElevenLabs credits for the build chat | 0 | `elevenlabs.cap` |

The build work has no hour cap [HOUSE-RULES.md rule 3].

Two caps are the planner's and not yours. Change either in one line in the chat: at most 3 generated clips for the street (`film.street.maxClips`), and at most 4 takes of any one generated picture or clip (`work.takesPerAsset`).

## Reading the numbers in a status

The shared quality rules give a 7 or more only by ranking a still among comparison pictures, work you delivered and work you sent back (`kit/shared/quality-bar.md`, rules 28 to 37). That set of pictures does not exist yet (`kit/07-QUALITY-BAR.md`, Until the sets exist). Until it does, the highest number a status shows is `6, clear`: nothing severe is open against the unit and it is waiting for your eye. A 6 is not a pass, and every status says so. Quality work on a unit ends only when the hours are used up or when you say the unit is done; praise alone does not end it.

## If you get a QUALITY CHECK

Reply `Keep working on quality` with hours (no number adds 12 [HOUSE-RULES.md rule 3]), or `Good, move on`. See `kit/shared/quality-bar.md`, rules 18 to 27.

## If a task ends early

After `BUILD COMPLETE`, send nothing. Otherwise send:

```
BUILD MODE
Project: Weather App
Pull https://github.com/BrandonChurch93/Weather-App and continue from kit/PROGRESS.md. Read AGENTS.md and kit/addenda/ first. Same rules.
```

## To ask for a status at any time

```
Post a status now as kit/shared/status.md says, with the newest screenshots and preview attached. Do not stop working.
```

## After BUILD COMPLETE

- The app is at its working address. Its public address is your Vercel project, once you have connected it by the steps the chat sent. If that is still owed, `BUILD COMPLETE` says "Vercel pass owed".
- If you chose the MacBook Pro for the final render, the steps are in the repo's `README.md`.
- Portfolio package: see `kit/shared/HOUSE-RULES.md`, Portfolio Live link.

## If you want more polish after it completes

```
BUILD MODE
Project: Weather App
Extension.
Pull https://github.com/BrandonChurch93/Weather-App. Run one extension as kit/shared/closing-blocks.md says.
What to change: <your notes>
```

## Things only you decide

- The final resolution and the render host. Your words, Dec 4, 2026, 4:23 PM MT: "I don't know if I'm going to export the final video at 1080 P or 4K. I'll let that chat know when we're closer to finishing." The chat asks once, when the frozen film exists.
- Connecting your Vercel project to the repo. The chat sends the exact steps once. Only the public address waits on it.
- Your answer at a quality check.
- A major change to the look, if one ever arises: the chat shows it to you first, with a picture, and carries on with the rest.
- Another track, if you ever want one: send the file in the chat and the film is fitted to it.
