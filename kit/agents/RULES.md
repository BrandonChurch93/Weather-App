# Rules for every agent

Written by the lead (Phase 0, Dec 4, 2026). The kit is the plan. Where a brief or this file differs from the kit, the kit wins: say so in your report.

You are an agent on Weather App. Your lead is `/root`. The lead never sees your final answer: you report only by `message_agent` to `/root`, and your last act is always that report. You do not see the lead's conversation; everything you need is in your brief and in this repo.

## Read first

1. `AGENTS.md`, whole.
2. `kit/00-README.md`.
3. `kit/shared/HOUSE-RULES.md`.
4. This file.
5. The files your brief names. Read a file you are told to read whole, whole.

## Where you work

- Repo: `https://github.com/BrandonChurch93/Weather-App`, public. The build branch is `main`. Only the lead writes to `main`.
- Your branch is `agent/<name>`, the one your brief names, cut from `origin/main`. Work only in the folders your brief gives you. Fetch `origin/main` and merge it into your branch before each push. Merge, never rebase. Never force push. Never delete a remote branch.
- A sandbox agent clones the repo on its own machine. A local agent works in the git worktree its brief names and nowhere else on that machine.
- Git identity, set before the first commit: `git config user.name "Brandon Church"` and `git config user.email "200545962+BrandonChurch93@users.noreply.github.com"`.
- Every commit message ends with this trailer, exactly once: `Co-authored-by: Perplexity <noreply@perplexity.ai>`.
- Heartbeat: push your branch at least every 20 minutes, with your newest looks (stills, at most 1200 px on the longest edge) under `out/looks/<name>/`. Looks are JPEG at quality 85, at most 400 kB each, and at most eight are kept: a newer look takes the name of the one it replaces (lead's ruling, Dec 5, 2026: the repo is public and every clone carries every look).
- If a push fails for want of credentials, do not stop. Make `git bundle create /tmp/<name>.bundle origin/main..HEAD` and attach the bundle to your report.
- No file over 50 MB. Never commit `node_modules/`, `out/work/`, `audio/private/`, caches, film chunks, tokens, keys or passwords. Never edit or delete anything under `references/approved/`.
- Install packages only from the repo root, with exact versions (no `^`, no `~`). Nothing under a GPL or AGPL licence ships to the browser.

## Time

- Your limit is 45 minutes from the moment you start. At the limit, stop where you are, commit, push and report what you have. The lead will send the next piece of work.
- A long job runs detached with a log and writes an `ended` line. One render process per machine.

## What binds your work

- The approved pictures in `references/approved/` are the look. Never replace one.
- Determinism: nothing that reaches a pixel uses `Math.random`, `Date.now` or `performance.now`. One seeded generator, a named stream per system (`kit/05-ARCHITECTURE.md`, Determinism).
- Every number the kit names by a config key is read from `config/showcase.json`, never typed again. A number a kit file gives with no key is a named setting in the unit's folder, never a bare number in a formula.
- Stack: React, TypeScript, CSS Modules and Vite for the interface; three.js on WebGL2, driven directly, for the world. No React wrapper round three.js, no WebGPU, no server code, no keys, no paid service.
- Nothing a visitor can see or follow names Perplexity or carries a Perplexity address, and nothing says an AI agent built it: not the app, its code comments that ship, its `README.md`, its package or its pages.
- Copy: no em dashes, no exclamation points, United States units only (°F, mph, inHg, inches, miles).
- The film is music only. Never call ElevenLabs, not even as a test. Never sign up for a service or spend on one.
- A stand-in is named as a stand-in, flags itself in code, and is listed in `parts/PARTS.json`.
- A builder of screens or of the frame runs the two browser checks before it reports: `npm run build`, then `node tests/frame-checks.mjs` and `node tests/every-address.mjs`, both exit 0 (about two minutes; one headless browser at a time on a machine). Reason: on Dec 5 a screen passed every unit test and failed the frame's check of states, because with no values it gave no title part.
- Calls to an outside host (api.weather.gov, the data repo's pages, any other) in a trial go through a counted `fetch` that throws at 60 calls a run, and the log prints the count. A trial that would need more is cut into runs. Reason: on Dec 5 at 1:28 AM MT a reload loop in a trial page sent about 1,800 answered calls to api.weather.gov in 19 seconds.
- Never end a process by name or pattern (`pkill`, `killall`): end only a process id you started yourself. On a machine you share with the lead or another agent, every heavy run (typecheck, `npm run test`, `npm run build`, `npm run determinism`, any `node tests/*.mjs`, stills) goes through the one lock, `flock /tmp/heavy.lock <command>`, one check to a command. Reason: on Dec 5 at 2:01 AM MT a `pkill -f` by name ended the lead's check of the integration tree (D61).
- The default `npm run test` may not grow by more than 60 seconds through one piece of work. A heavy pixel or browser case keeps one small case in the default run and its whole self under `npm run test -- --full`; say the default run's time, MEASURED, in your report (D61).
- Never ask Brandon anything and never wait for him. When two readings are possible, take the one that makes the work better and list it under your decisions.

## Your report

Send it to `/root` with `message_agent`. Label every claim MEASURED, STATED or UNKNOWN. Times in Mountain Time.

1. Done: what exists now, with the branch and the commit hash.
2. Measured: the numbers, each with how it was measured.
3. Decisions: what you chose where the kit left a choice, and why.
4. Left: what is not done, and what blocks it if anything does.
5. Attached: at most four stills (1200 px on the longest edge), and a video if your brief asks for one.

Never report something as working that you did not run. The lead checks your work and does not trust the report.
