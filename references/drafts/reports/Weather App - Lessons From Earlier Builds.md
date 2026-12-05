# Weather App - Lessons From Earlier Builds

Started: Fri Dec 4 16:24:00 MST 2026 (TZ=America/Boise date)
Finished: Fri Dec  4 16:40:57 MST 2026 (limit raised to 65 minutes by /root's second mail; questions 11 to 16 added by its second and third mails)

How to read the labels. MEASURED: a repo file records it as measured, or I read the code or config myself (repo, path, line or heading given). STATED: a repo file claims it without a measurement. UNKNOWN: not found. Line numbers are those of the commit listed below. Everything was read from sparse, shallow clones of documents and config only. No picture, video, model or sound file was fetched. Nothing on GitHub was changed.

## Repos read

| Repo | Commit read (short) | Date of commit | How much was read |
| --- | --- | --- | --- |
| Snow-Globe-Perplexity | e1786e2 | 2026-12-04 | kit/PROGRESS.md (most sections), kit/03-METHOD.md, kit/05-ARCHITECTURE.md (hosting), kit/CLOCK.json, config/showcase.json, vercel.json, .vercelignore, RENDER-ON-YOUR-PC.md (parts), AGENTS.md (grep) |
| Drawn-Frame-Recorder | b9c9ae7 | 2026-11-27 | README.md, docs/CONTRACT.md, docs/PROJECTS.md |
| cyberpunk-car-perplexity | 1269d6d | 2026-11-28 | kit/PROGRESS.md, kit/addenda/002-approved-look.md |
| Sun-Flower-Perplexity | d70d76f | 2026-11-24 | kit/v2/NOTES-FROM-BRANDON.md, kit/v2/PROGRESS.md, kit/v2/briefs/sky.md, kit/v2/briefs/rain.md, vercel.json |
| Warehouse-Robot-Manager | 7aaa510 | 2026-11-27 | kit/PROGRESS.md (tool record, capture budget, notes, final scores), kit/05-ARCHITECTURE.md, kit/03-METHOD.md, config/showcase.json, vercel.json |
| PC-Desktop-Builder | eeef3a3 | 2026-11-13 | kit/addenda/02-preloader-and-warm-up.md, kit/PROGRESS.md (measurements, glass lines), kit/04-WORLD.md (glass lines), vercel.json |
| horology | 29e3fa7 | 2026-11-02 | docs/05-engineering.md, docs/11-revision-7.md, docs/builder-notes.md (glass, phone lines), vercel.json |
| brandon-church-how-its-made | a0166be | 2026-12-03 | README.md, vercel.json, file list |
| Solar-System-Perplexity | eecb3f6 | 2026-12-04 | kit/PROGRESS.md (status, review notes, local render lines) only |
| Portfolio-Website-v3 | 43dde87 | 2026-12-04 | RULES.md, vercel.json, BRIEF.md by search only; LOG.md entry of 2026-11-23 (for question 12) |
| Galactic-war (added by /root's second mail) | f3e47bf | 2026-12-02 | AGENTS.md, config/showcase.json, kit/05-ARCHITECTURE.md, kit/08-BUILD-ORDER.md, kit/10-KICKOFF.md (search), kit/PROGRESS.md (status, phases, render budget, notes, decisions 73, 101, 177, 184 and the preview lines) |
| Desert-Tomb-Expedition (not on the brief's list; read for questions 13 to 16 only, because no listed kit is new enough to answer them) | 368f20b | 2026-12-04 | kit/07-QUALITY-BAR.md "The critics", kit/08-BUILD-ORDER.md line 50, kit/12-SOUND.md section 10, kit/addenda/001, kit/05-ARCHITECTURE.md hosting, AGENTS.md and kit/PROGRESS.md by search, vercel.json, .gitignore |

## Ten-line summary: what should change the Weather App plan most

1. Software drawing in the sandbox hides graphics card faults. Three builds found theirs only on real hardware: white glass on Brandon's iPad (a `pow` with a negative base), a Metal limit of 16 fragment samplers, banding under Direct3D from `asin`, `acos`, `atan`. Guard the shader maths from day one and get a real iPhone and iPad look in Phase 0, not at the review.
2. A long first frame loses the picture. On a hosted Apple M1 machine the Snow Globe's first frame kept the card busy 8.0 to 9.9 s and Chrome ended its graphics process; the page then showed only "The globe stopped drawing." Warm in small slices, never one long frame, and have an answer to a lost context.
3. Warm everything behind a truthful preloader and prove with a counter that nothing is made afterwards. This cured the 1 to 2 frames a second drops at scene changes (Sun Flower) and first-use stalls (PC Builder: 530 programs after warm-up, never more).
4. Plan the 4K film for Brandon's own graphics cards from the start, on the `window.drawn` contract (frame number only, fresh page every 80 frames, parts of 120 frames). In software a photoreal frame cost 9 to 75 s per sample at 1080p; no photoreal film reached 4K in the sandbox.
5. Real glass refraction is costly and fragile. Each build ended on a cheaper route: Snow Globe fell back from vertex refraction to drawing the inside to its own target; horology removed the three.js transmission pass; PC Builder used two meshes (tint plus additive specular) with reflections of placed studio cards. Decide the glass route and its cost in Phase 0.
6. No unit in any build reached the pass score of 9. Critic rounds ate the clock (Snow Globe: 207.89 h used against a 12 h allowance after review). Brandon signed off on what he saw. Cap rounds hard and put his eye in the loop early and often.
7. He reviews on a phone and an iPad. Results must stay visible in the chat, as screenshots and low-resolution videos, each with a name of its own. Same-named files and vanished posts are his most repeated complaint. The Galactic War way (section 11): an animatic on the real music in Phase 1, a whole-film blockout of stand-in shapes in Phase 2, then numbered 960x540 previews at 30 frames a second that fill in as parts are built. Send each one as a video file in chat from the start; in Galactic War he had to ask.
8. The weather faults critics named again and again: rain and snow as uniform parallel streaks at one depth, fog that thins in place, no rings or splashes, sine-wave ripples, ice as opaque white, flicker from reseeding samples each frame. Write these into the kit as named checks.
9. A real interface in a film works when the page runs on an injected clock, hover and pressed come from state (never `:hover`), fonts and maps are loaded before frame 0, and the window is captured at device scale 2. Browser virtual time failed.
10. Hosting is Brandon's own Vercel (Pro plan, by his word), static, built by `npm ci` and `npm run build` on a clean clone, and nothing on any page may point to Perplexity. The review page moves to brandon-church-how-its-made as a plain folder.

## 1. Glass

What was tried and what it proved.

- Snow Globe, the plan. STATED (Snow-Globe-Perplexity, kit/03-METHOD.md, section 2): the inside is drawn through refraction vertex by vertex (a search by Snell's law in the vertex shader with fixed steps), with a shell over it: outer reflection, a fainter inner-face reflection for thickness, an analytic through view, an air bubble; the rim fades by the glass's reflectance. Config values, MEASURED by reading config/showcase.json block `globe`: `liquidIor` 1.333, glass index 1.5, thickness 3 mm. Named fallback in the same section: three.js physical transmission with the inside drawn first to its own target.
- Snow Globe, what happened. MEASURED (kit/PROGRESS.md, "Look lock", ladder moves 5, 10, 15, 35): the build moved to the fallback. Locked settings are in `src/globe/shell.ts` `glassLook`, 5 draw calls.
- Snow Globe, what worked and what did not. STATED by the Builder (kit/PROGRESS.md line 540, "What worked and what did not"): worked: reading the approved image and the fit still as numbers along the same rays before and after each change; using a copy of the inside as the source for the rim zone and the seat, with no extra draw call. Did not work: showing more bend than the approved image; adding light in place of form (a sheen, the bubble's lit band).
- Snow Globe, what critics still said at the end. MEASURED as recorded critic words (kit/PROGRESS.md lines 504, 473 and nearby): the inside is "not bent or enlarged by liquid at all"; the glass "reads as an opaque grey felt dome"; the glass "ends on a straight horizontal line perched atop the upper brass ring instead of seating inside it". Winter closed at its round limit, not as a pass (kit/PROGRESS.md, "Units": Round 7, R1 7, R3 5, R4 4, jury 4 of 15 against 7 of 10 on controls).
- White glass on a real iPad. MEASURED cause in code, STATED cure (kit/PROGRESS.md decision 133, line 1013, 2026-11-26): `pow(x, y)` with a negative base in the shaders of `src/globe/shell.ts`. The software renderer gives a number; an Apple graphics card gives NaN, and the whole disc went white. Cure: all 272 `pow` calls guarded, a test `tests/glsl-safe.test.ts`, a `NUMBER_GUARD`, and `npm run strict` (tools/strict.mjs), which renders the key pictures with the open cases returning NaN. Decision 156 did the same for 371 `normalize` calls. The record says itself that the mend "is proven in software under the strict rule and nowhere else" (line 1013). On a real Apple card: UNKNOWN.
- horology (watch). MEASURED by reading docs/05-engineering.md line 160: three.js draws one transmission pre-pass a frame whenever any transmissive object is in view, holding only opaque objects, so transmissive objects never show through each other, and double-sided transmissive meshes draw twice. Line 156: the loupe lens was made "transparent, not transmissive" (opacity about 0.3, `depthWrite: false`, clearcoat 0.2). Line 238: `transmissionResolutionScale` 0.5 on both tiers. docs/11-revision-7.md lines 14 to 17 and 49 to 51 (STATED as "measured in the sandbox, reasoned for the GPU"): seven scene renders a frame on desktop was the cost, and the plan was "Remove the transmission pass". docs/builder-notes.md line 462: for gems, "Transmission was tried first and dropped: a transmissive stone over a black ring shows the ring, and the stones went grey."
- horology, glass that reflects. STATED (docs/05-engineering.md line 243, docs/builder-notes.md lines 320 and 385): a planar mirror into a half-resolution half-float target with an oblique near plane, mixed by a Fresnel term `0.12 + 0.88 (1 - cos)^3`, premultiplied blending so the surface under the glass keeps its colour where nothing reflects.
- PC-Desktop-Builder (tempered glass panel). STATED (kit/04-WORLD.md line 66): "Glass is two meshes. A tint layer with normal blending and low opacity, and a specular layer that is black, very smooth and additively blended". Real thickness at edges, a painted border. Lines 43 and 46: hide the glass while the occlusion pass reads depth, or it occludes everything behind it; clamp the planar mirror and hide the specular layer in its render, or bloom picks up sparkles. kit/PROGRESS.md lines 176, 187, 210 (STATED by the Builder, after four critic rounds): an environment map at infinity gave no reflection with an edge, so the glass read as "an empty frame"; the cure was analytic studio cards at real distances and the glass's own environment of strip lights. Line 187: three.js r187 ignores `envMapIntensity` when a material has no `envMap` of its own.
- A program recompile trap. STATED (horology docs/05-engineering.md line 37): `MeshPhysicalMaterial` setters for `transmission`, `clearcoat`, `iridescence`, `dispersion` and others force a shader recompile when the value crosses zero; floor the value at 1e-4.

For the Weather App:
- Choose the glass route in Phase 0 and measure its cost on a real Apple device: thick glass panels as two meshes (tint plus additive specular) with reflections of placed cards; sculptures with the inside drawn once to its own target and bent in the shell. Do not start from the three.js transmission pass for many overlapping glass things: they will not show through each other.
- Put the guards in before any look work: no `pow` with a base that can go negative, no `normalize` of a vector that can be zero, a strict check that fails the build, and a region check that the glass has not turned white.
- Give critics and the Builder numbers along fixed rays against the approved picture. "More bend" and "more shine" without form made it worse.

## 2. Water, rain and snow

- Cyberpunk car, what Brandon approved. MEASURED as his recorded approval (cyberpunk-car-perplexity, kit/addenda/002-approved-look.md, 2026-11-20): "The colors" and "The colors reflecting up from the rain puddles on the ground". STATED there: the reflection "is what Brandon asked for most": standing water mirrors the city, one long vertical streak per sign broken by ripples, beads hold small images of the sources; planar reflection plus a cube capture. Rule of that addendum: a critic issue asking for less colour or reflection than the approved image is declined.
- Cyberpunk car, the water faults. MEASURED as recorded (kit/PROGRESS.md line 493, 2026-11-22): the approved deck is "a dark water sheet with one narrow long column per sign and drop rings; ours is granular, the columns spread sideways and speckled, no rings visible". Line 495: one rain model, impacts drawn from the same Marshall-Palmer drop distribution as the falling rain at 25 mm/h. Line 611: ring wave slope figures from Capolino et al. 1998 (rms slope about 0.1 at 25 mm/h), https://escholarship.org/content/qt2nm3p62k/qt2nm3p62k.pdf . Round 10 critics: rain "streaks read as a uniform overlay"; a rivulet on glass with "a track line ahead of the drop, a tail like a scratch (the fault the user saw in the film)". Cure on branch `film/water2`: track and chain removed, physical beads, sparse rivulets. After it, Brandon (2026-11-26, line 1361): "Honestly, the video looks great to me."
- Cyberpunk car, flicker. Brandon, 2026-11-26 about 2:10 pm MT (kit/PROGRESS.md line 1369): "there is a lot of light flickering happening... If they were syncing with the music, it would actually look a lot cooler." STATED cause: two samples a frame reseeded from the frame number. Cure: samples held by shot (4 held samples) and a light pulse driven from the bass cues.
- Sun Flower, rain. MEASURED as recorded critic words (Sun-Flower-Perplexity, kit/v2/briefs/rain.md, about version 1): "rain streaks are sparse, uniform parallel lines ... with no depth layering, atmospheric mist, or airborne ground spray"; "the puddle is a narrow ribbon with smooth sine-wave ripples, soft matte edges, and almost no raindrop splashes". The brief asked for: streaks in depth layers, a far grey veil, each drop as a lens, arrival as first big drops, a crown and a ring for each landing, a puddle with a meniscus and a mirrored sky, lightning lighting the cloud from inside. Whether version 2 reached all of these: later critics still wrote "rain as thick pale streaks" (kit/v2/PROGRESS.md), so not fully.
- Snow Globe, snow. MEASURED as recorded critic words over five rounds (kit/PROGRESS.md lines 451, 469 and nearby): "long, broad, parallel ribbons", "a flat, opaque white fill", "milky fog that thins in place", "uniform-width curved white streaks ... all equally sharp at one depth". STATED as what worked (Look lock): each flake a separate dash along its own path at its own depth, lit by the lights inside, with variety of size and defocus; winter counts 90000 flakes and 12000 glitter (config). Method, STATED (kit/03-METHOD.md section 8): particles simulated on the processor in typed arrays at fixed steps from a seed, drawn as instances, hashed coverage so nothing is sorted; "A flat round sprite is the thing to avoid"; the storm's hiding is a lit volume, not particles.
- Snow Globe, ice and still water. MEASURED as recorded critic words (kit/PROGRESS.md line 475 and nearby): icicles "milky opaque white ... white plastic or wax"; frost arriving "like a mask" or "decal"; the pond "a flat gray strip", a "uniform blue insert". Bands in slow gradients were cured with dither and grain (STATED).
- Sun Flower, frost. Brandon, 23 Nov 2026 06:07 UTC (kit/v2/NOTES-FROM-BRANDON.md): "You want to see like frost glistening in the sunlight and just the high detail on it." Critics on the result: frost as "white tufts and caps laid on".
- Rain threads falling into still water as glass, lightning inside a glass cloud, fog, rainbow: no earlier build made these. UNKNOWN.

For the Weather App:
- Write the named faults into the quality bar as checks with pictures: streaks at one depth, a uniform overlay, fog that only thins, no rings or crowns where rain meets water, sine ripples, white plastic ice. Drive rain rate, drop sizes and ring slopes from one physical model (Marshall-Palmer at the shown rate), not from taste.
- The water that pleased Brandon most was a dark still sheet that mirrors light sources as long columns broken by drop rings. Start from that for the water under the sculptures.
- Hold random samples steady within a shot. If light pulses, pulse it on the music.

## 3. Sky and light by time of day

- Sun Flower is the only build with a full sky. STATED method (Sun-Flower-Perplexity, kit/v2/briefs/sky.md line 26 and kit/v2/PROGRESS.md): atmosphere tables in the manner of Hillaire's 2020 paper "A Scalable and Production Ready Sky and Atmosphere Rendering Technique" (transmittance and multiple scattering made at load), a sun disc with limb darkening, a moon, stars, and volumetric clouds marched once a frame in `prepare()` into a panorama that `render()` only looks up. Quality levels film, high, low. Under 96 MB. The sky is a pure function of the instant. `light()` returns direct, zenith and horizon light from tables on the processor, so the scene's lights follow the sky. A fog dial.
- How it was chosen. STATED (kit/v2/PROGRESS.md): three agents built candidates from one brief; three blind critics were unanimous for candidate B.
- Why it was built. Brandon, 22 Nov 2026 18:34 UTC (kit/v2/NOTES-FROM-BRANDON.md): "whenever there's a scene chain. We have a huge frame rate drop. It will go down to like one or two frames a second when it switches the backgrounds or scenes"; "no more hard cuts"; "We probably have to do a whole new sky system".
- Faults found. MEASURED as recorded (kit/v2/PROGRESS.md): cloud stipple at one sample (cloud atlas 464x288, magnified about 5 px); the sun's shafts after the storm "as flat cones"; a sunset to night to sunrise inside half a second "reads as a flicker".
- Sun and moon placed by true date, time and place: UNKNOWN in every repo read. Sun Flower's sky follows the film's instant, not an almanac.
- Portfolio-Website-v3 has a night sky that deepens under the pointer (BRIEF.md lines 1455 to 1473, Brandon's ruling of Nov 26: "I wanted to add more stars if that makes sense? So the scene should always have stars and look beautiful."). Held there: "No buffer rewritten every frame. A handheld has no pointer, so it keeps today's sky." Not a time-of-day system.

For the Weather App:
- Reuse the Sun Flower shape: tables at load, clouds marched once into a panorama, and one `light()` function that feeds every sculpture and the water, so glass, water and sky always agree. Add the true sun and moon position as the input in place of the film instant; that part is new work.
- Never change the time of day faster than the eye can read; a half-second day reads as flicker. Budget cloud samples so the live app has no stipple.
- Hold the three-candidates, blind-critics method for the sky: it produced a clear winner in one pass.

## 4. The frame recorder

- The contract. MEASURED by reading Drawn-Frame-Recorder docs/CONTRACT.md: the page offers `window.drawn = { ready, info(), frame(n) }`. `info()` returns `{ frameCount, fps, build?, forwardOnly? }`. The recorder sets `window.drawnJob = { width, height, fps, scale, options }` before the page's scripts run. Eight rules: time comes only from n and fps (no `performance.now`, `Date.now`, `THREE.Clock` or animation-frame time); the same frame gives the same pixels on a fresh page; the picture is whole when the promise settles; randomness is seeded; exact size; no transparency; no errors; no sound from the page.
- Is the HTML interface captured. MEASURED (docs/CONTRACT.md, `--set picture=`): yes, in the default mode `window`, which takes the page as the browser shows it, interface over canvas. Other modes: `element`, `canvas`, `pixels` (raw WebGL, fastest, no interface). For the Warehouse film the picture is the `#stage` element as the browser shows it (docs/PROJECTS.md line 127). For a page with no frame function there is a clock adapter (`--adapter clock --set seconds=N`, forward only).
- How it is run. MEASURED (README.md): `drawn doctor`, `selftest`, `check`, `still`, `record`, `join`, `music`, `adapters`. A fresh page every 80 frames (README.md lines 12 to 17), checked at each change against limits of 50 dB whole picture and 35 dB worst square. Parts of 120 frames, each verified and kept, never drawn twice, resumable, joined by stream copy (line 20). Music laid with `--music` and `--music-start`, held within 8 ms (line 27). Encoding: H.264 High 4:2:0 8 bit, CRF 17 under 45 Mbps, a keyframe every 2 s, no B-frames, BT.709. Timeouts: `--ready-timeout` 180 s, `--frame-timeout` 600 s, `--tries` 3. On a Mac run under `caffeinate -is`, inside screen or tmux.
- Why 80 frames. STATED (README.md line 13, from Warehouse `tools/lib/drawn.ts`, "not measured here"): at 3840x2160 the browser grew about 22 MB a frame to 4.2 GB after 188 frames, then hung instead of failing; with a fresh page every 80 frames it stayed under 2 GB.
- Frame times in the cloud (software, 2 cores, no graphics card). MEASURED: Warehouse film, interface over 3D, 2.57 s a frame at 1920x1080 draft and 11.26 s a frame at 3840x2160 final, about 12.9 h for 3,793 frames (docs/PROJECTS.md lines 476 to 482). Solar System at draft: 2.04 s at 960x540, 14.48 s at 3840x2160 (README.md lines 324 to 325). Character Creator: 4.1 min a frame at 1920x1080, 7.7 min at 3840x2160 (docs/PROJECTS.md lines 190 to 191). The Carcass: 180 frames at 4K in 49 min, 16.36 s a frame (line 361).
- Photoreal scenes cost far more. MEASURED: Snow Globe real winter scene 36.04 s a sample at 3840x2160, 883.7 s for one final picture of 24 samples, 9.15 s a sample at 1920x1080; Film B at hd final would take 117.8 h on one machine (Snow-Globe-Perplexity kit/PROGRESS.md "Render budget", lines 319 and 332). Cyberpunk car 74.8 s a sample at 1080p, first sample 214 s of which 140 s is shader compile (cyberpunk-car-perplexity kit/PROGRESS.md line 87); the delivered film was 2,760 frames at 1920x1080, 2 samples, 255 to 284 s a frame, drawn on 60 machines, and never reached 4K. Sun Flower 36 to 58 s a frame at 1080p draft, 410 to 748 s at 48 samples (kit/v2/PROGRESS.md).
- Frame times on a MacBook Pro. UNKNOWN. Drawn-Frame-Recorder README.md line 270: "Nothing in this repository has been run on a Mac, or on any graphics card." The nearest figures: STATED by a PC report, 6.3 seconds a frame at 4K on Brandon's RTX 5080, 14.9 to 18.8 hours for the Solar System film (Solar-System-Perplexity kit/PROGRESS.md line 3104). The cyberpunk car's try on an Apple M4 Pro (ANGLE on Metal) failed before the first frame: Metal allows 16 fragment, 16 vertex and 32 combined samplers and 22 programs were over (cyberpunk kit/PROGRESS.md line 1258, 2026-11-25).
- Hardware does not draw like software. STATED (Snow-Globe-Perplexity RENDER-ON-YOUR-PC.md lines 360 to 371): a frame is never asked to equal its software reference; floors are 38 dB whole picture, 40 dB for a cut, and "A region of the glass must keep its mean brightness and must not turn white." Solar System (kit/PROGRESS.md line 3100): Neptune showed "stair-stepped bands plus black specks" under Direct3D because its compiler replaces `asin`, `acos`, `atan` with short polynomials. STATED, not run (Drawn-Frame-Recorder README.md line 97): an Apple card draws points up to 511 px only.
- The check that catches a broken contract. MEASURED (docs/PROJECTS.md line 213): `drawn check` found that Character Creator drew frame 100 differently on a fresh page (44.45 dB) at its commit of 25 November.
- Brandon's choice. 2026-11-27 (Solar-System-Perplexity kit/PROGRESS.md): the 4K 60 fps film is drawn on his own machines, Windows RTX 5080 first, MacBook Pro M4 Pro second. His earlier words (second review note, 2026-11-23): "download this from the repo to my local Mac", "take a screen of each frame 60 times a second and export this as a perfectly smooth 4K 60 FPS video so the frames have to be there".

For the Weather App:
- Build `window.drawn` into the app in Phase 0 and run `drawn check` at every gate. All motion, weather and interface time must come from the frame number. Picture mode `window`, so the glass panels and type are in the film.
- Plan the 3840x2160 film for Brandon's RTX 5080 or MacBook Pro with a written handoff file, and draw only previews in the sandbox. Before that, pass a hardware preflight: at most 16 samplers in any fragment shader, no `asin`, `acos`, `atan` on values the picture depends on, no point larger than 511 px.
- Measure seconds per frame at the first real scene and write the film length the budget allows before the look is locked.

## 5. A real interface inside a film

- Warehouse Robot Manager is the proof. MEASURED (Warehouse-Robot-Manager kit/PROGRESS.md "Tool record", line 106; kit/05-ARCHITECTURE.md): the page in the film is the product itself (React, CSS Modules) run on a held clock. The planned browser virtual time FAILED: `HeadlessExperimental.beginFrame` is missing in headless Chromium 147, and `Emulation.setVirtualTimePolicy` alone gave 0 of 45 matching frames. The injected clock `src/capture/inject-clock.js` was PROVEN on 2026-11-21: it stands in for `setTimeout`, `setInterval`, `requestAnimationFrame`, `performance.now`, `Date` and the document timeline; each frame it advances timers, steps the film clock, waits for React to be idle, sets CSS animations and transitions to their time, takes one real frame, then syncs again. 9 of 9 comparisons were pixel-identical.
- Rules that came from it. STATED (kit/05-ARCHITECTURE.md): hover and pressed styles come from component state, never `:hover` or `:active` ("A script cannot trigger those selectors, and the film's cursor is a script"). Everything is loaded before frame 0 (fonts, maps). The harness object is `window.kestrel` with `ready, info(), settle(), setTier(), setDiagnostic(), setPose(), seek(), state()`. Modes: live; `?shot=<state>&theme=&tier=`; `film.html`; `loop.html`. The final tier is drawn at device scale 2 and reduced.
- Cost. MEASURED (kit/PROGRESS.md "Capture budget", 2026-11-23, 2 cores, software): film at 1920x1080: draft 1.50, review 2.95, final 5.73 s a frame; interface-only frames 0.15 to 0.50 s, frames with the 3D floor 4.5 to 9.5 s at final. Capturing with the page composited on the processor (`--disable-gpu-compositing`) cut times by about a third to a half.
- Faults. MEASURED as recorded: one frame (2360) hashed differently once in ten drawings; a critic pack listed cursor moves the film did not show; the opening screens were 1920x1080 pictures enlarged at 4K (Drawn-Frame-Recorder docs/PROJECTS.md line 455). The film is 30 fps and forward only (`kestrel.seek(n)` replays).
- What Brandon said of it. 2026-11-24T05:54Z (kit/PROGRESS.md "Notes from Brandon"): "these videos look super low quality are they're like 720 P or something? I was expecting super clear. 4K. It's like when it zooms out everything it's super blurry and hard to see." 2026-11-24T18:54Z: "I don't think the music should start on the prompt screen. I think it's just start after the prompt is done generating"; "that's really a stand out factor here is how incredible the application looks, and it's 3-D form"; "I also noticed there wasn't a whole lot that was matching the audios specific movements."
- Snow Globe took the other road. STATED (Snow-Globe-Perplexity kit/03-METHOD.md section 15): the interface is plain HTML and CSS Modules over the canvas and "is never drawn into a computed frame except in the four `screen` stills".
- Typing screen. STATED (Warehouse AGENTS.md and kit): the opening screens come from the skill `org:synthetic-query-typing`; its font is cleared for private demos only and must not ship in a public page.

For the Weather App:
- The film must show the real app, so use the injected clock pattern, state-driven hover and pressed, every font and map tile loaded before frame 0, and capture the window at device scale 2 for 4K so white type on glass is sharp when the camera pulls back.
- Lead and punctuate the film with full-frame 3D close shots of the sculptures on the big moments of the track, and start the music after the prompt screen. He asked for exactly this.
- Make the film seekable to any frame (not forward only), so parts can be drawn on many machines without a replay.

## 6. Apps on phones

- A real iPad showed what software could not. Brandon, 2026-11-26 about 02:19 UTC, with a screenshot from his iPad (Snow-Globe-Perplexity kit/PROGRESS.md line 1149): "Is the glass supposed to be white on all four options? I wasn't able to actually look at the inside and see how good that looks". Cause and cure are in section 1.
- No real-device probe exists. MEASURED (Snow-Globe-Perplexity kit/PROGRESS.md "Probe results", line 1166): "none". horology docs/builder-notes.md lines 5, 164, 176, 181, 262: "fps: not measurable in sandbox", "Needs the Operator: real device frame rate (a GPU desktop and a phone), other browsers (Safari, Firefox), real touch feel." So frame rate on a real iPhone or iPad: UNKNOWN in every repo.
- Losing the picture on Apple hardware. MEASURED by an agent on a hosted Apple M1 (Virtual) machine (Snow-Globe-Perplexity kit/PROGRESS.md lines 3306 and 3326): the card was lost in 4 of 12 plain loads of winter, 8.4 to 11.8 s after the first picture; winter's first frame kept the card busy 8.0 to 9.9 s; the kernel ends a waiting command buffer after about 5 s; Chrome then ends its graphics process. STATED from Chrome's source: two losses for one address inside two minutes block the address. A candidate mend (hold the canvas and the still until the frames run again, then fade): 0 of 20 loads lost against 17 of 32. On a visitor's real card: UNKNOWN.
- Quality levels that were planned. MEASURED by reading Snow-Globe-Perplexity config/showcase.json `live`: `defaultQuality` auto, `probeFrames` 90; high (all particles, pixel ratio cap 2, shadow map 2048, planar reflection, floor 50 fps), medium (0.6 of particles, cap 1.5, 1024, planar, 40), low (0.3, cap 1, 1024, baked reflection, 30). Triangle caps 1.8M, 1.1M, 0.6M; at most 140 draw calls. horology docs/05-engineering.md line 234: desktop at most 350k triangles and 150 draw calls; mobile at most 220k and 140, "30+ fps on a recent phone" (a target, STATED). horology docs/11-revision-7.md: the governor "only steps down, slowly", never back up, and started at pixel ratio 2 on Retina; the plan capped desktop at 1.5.
- Formats. MEASURED (Snow-Globe config `formats`): phone 390x844, tablet 1024x1366. Warehouse measured its phone layouts at 390 by 844, 430 by 932 and 390 by 700 and tablet at 768 by 1024 and 1024 by 1366, in the sandbox browser only (kit/PROGRESS.md lines 1323, 1361); smallest text held at 11 to 12 px.
- Lighter on a phone. STATED (Warehouse kit/03-METHOD.md section 8): on a phone only the hero floor is live; other sections show stills. horology (docs/09-revision-5.md line 80): mobile gets no props and no refraction.
- Float targets. MEASURED (Snow-Globe-Perplexity kit/PROGRESS.md lines 217 to 219, decision 11): only `EXT_color_buffer_float` is portable; half float is missing in Firefox WebGL2; fallbacks are 16 bit (75.0 dB) and 8 bit (34.5 dB).
- Textures. STATED (Snow-Globe kit/PROGRESS.md, "For Brandon to decide" item 7): compressed GPU textures made files larger and maps less exact there; the app shipped near-lossless WebP at 129 of 500 MB.
- First picture times in software, MEASURED: Firefox 55.2 s (line 1630); phone size 3244 ms, tablet 4296 ms (line 1714).

For the Weather App:
- Get the first rough sculpture onto Brandon's real iPhone and iPad in the first days and ask him for one screenshot each. That one step would have caught the white glass a full review earlier.
- No single frame or warm-up step may hold the card for more than about a second on a phone. Slice the warm-up, probe quality before the warm-up, let the level step up as well as down, and handle a lost context with a still and a quiet reload.
- Design the iPhone size as its own lighter scene (fewer particles, pixel ratio cap 1 to 1.5, baked reflection, no refraction pass), not the desktop scene turned down at the end.

## 7. Hosting

- What each repo's `vercel.json` holds, MEASURED by reading the files:

| Repo | vercel.json |
| --- | --- |
| Snow-Globe-Perplexity | `buildCommand` `npm run build`, `outputDirectory` `dist`, `installCommand` `npm ci`, `framework` null, `cleanUrls` false, `trailingSlash` false; `git.deploymentEnabled` false for `agent/**`, `rehearsal/**`, `relay/**`, `film/**`, `render/**`; an `ignoreCommand` that skips a build when only `kit/` and `out/` changed; immutable cache headers for `/assets` and `/audio`, no-cache for html |
| Warehouse-Robot-Manager | `$schema`, `framework` null, `installCommand` `npm ci`, `buildCommand` `npm run build`, `outputDirectory` `dist`, `trailingSlash` true |
| Sun-Flower-Perplexity | `$schema`, `framework` null, `installCommand` `npm ci`, `buildCommand` `npm run site`, `outputDirectory` `site` |
| PC-Desktop-Builder | `buildCommand` `npm run build`, `outputDirectory` `dist`, `framework` `vite` |
| horology | `buildCommand` null, `outputDirectory` `.`, `cleanUrls` true, cache headers for `/src` and pictures |
| brandon-church-how-its-made | `$schema`, `trailingSlash` true, `git.deploymentEnabled`: `main` true, `*` and `**` false |
| Portfolio-Website-v3 | `git.deploymentEnabled`: `main` true, `look/*` and `look/**` true, all else false |

- `.vercelignore`. MEASURED (Snow-Globe-Perplexity): `/assets-full/`, `/audio/`, `/references/drafts/`, `/references/terms/`, `/out/`, `/pipeline/`, `/scorecards/`. Other repos' `.vercelignore`: not read.
- The deploy check. STATED rules (Snow-Globe-Perplexity kit/05-ARCHITECTURE.md lines 296 to 310): `npm run build` on a clean clone, with nothing but the repo's packages, makes the whole site in `dist/`; static, relative URLs, works at any base path; no server code, no environment variables, no runtime network calls except its own files. Limits from config `host`: `maxShippedMb` 95, `maxFileMb` 20, `firstLoadMaxMb` 16, `maxBuildMinutes` 20; `npm run hostcheck` measures all four and check G16 reads it. MEASURED there: `dist` 60.78 MB in 100 files; 13.83 of 16 MB in 32 requests before the first picture. Warehouse (kit/05-ARCHITECTURE.md "Vercel"): the Builder cannot deploy; the clean clone `npm ci` then `npm run build` is tested at the Phase 6 gate. A real deploy on Vercel checked by a build chat: UNKNOWN in the repos read. Note the weather app needs live weather data, which the Snow Globe rule "no runtime network calls except its own files" does not cover: that is new.
- Plan. STATED by Brandon (Portfolio-Website-v3 BRIEF.md line 2617): his Vercel account is on the Pro plan, by his word of 12:51 PM MT on Dec 2. Earlier (Snow-Globe kit/PROGRESS.md "For Brandon to decide" item 5): the Hobby plan is for personal or non-commercial use only.
- The review page. MEASURED (brandon-church-how-its-made README.md): review pages live as plain static files, one folder per project under `public/`, served as they are; nothing is built. Adding a page: copy its files to `public/<project>/` with `index.html` at the top; add rows to both tables with each film's bytes and sha256; run the two checks; commit naming the source repo, branch and commit; push `main`. The checks: `grep -ril perplexity public | wc -l` must print 0; `find public -type f -size +100M` must print nothing. Rules: only `main` deploys; a page is moved as its own build made it; a file is taken from a repository or release at a named commit, never from a chat attachment; no file over 100 MiB; every commit authored as Brandon Church. The only page there now is `public/galactic-war/`, with a 1080p film of 98,680,423 bytes.
- The rule about Perplexity. Brandon, Dec 2 2026, 1:23 PM and 1:27 PM (Portfolio-Website-v3 BRIEF.md line 2620): "We also need to go through all our projects and see what links actually take us to perplexity how much rather host the review pages and things like that myself on sale that includes the interactive sites, the review pages, and so on everything should point of our sale and nothing to perplexity." ("sale" is Vercel, by that file's note.) And: "Crawl all the review pages and everything and make sure nothing points back to perplexity." RULES.md hard line 3: "No Perplexity address anywhere on the site." Hard line 2, his words: "Going forward on all these projects they should never say an AI agent built it."
- Public review pages. Brandon, 2026-11-27 (Warehouse kit/PROGRESS.md "Notes from Brandon"): "Yes, you can make the review page public! All films will have public review pages." and "The cyberpunk one was done really well. The other one should fit a similar vibe, matching its own aesthetic of the project."
- Earlier builds published to `<name>.pplx.app` during the build. MEASURED (Solar-System-Perplexity kit/PROGRESS.md "Status"): a site at Organization visibility answers 401 signed out, and only Brandon can change the switch. Snow-Globe AGENTS.md line 170: that hosting took about 500 MB a site.
- Repos public or private. Brandon, 2026-11-27 (Solar-System-Perplexity kit/PROGRESS.md line 1472): "No have all these repos private. It just caused a whole bunch of problems."

For the Weather App:
- Ship a root `vercel.json` in the Warehouse or Snow Globe shape (`framework` null, `npm ci`, `npm run build`, `dist`), a `.vercelignore` for work folders, and a `hostcheck` script with size and first-load limits as a gate. Decide early where the weather data calls and any key live, since a static site with no environment variables cannot hide a key.
- Write the review page as a self-contained folder with relative paths, a film under 100 MiB, and no word or link naming Perplexity, ready to copy to `public/weather-app/` in brandon-church-how-its-made. Run the same grep on the app's own `dist`.
- Work-in-progress links for Brandon must open on his phone without a sign-in.

## 8. Quality clock and scores

| Repo | Clock | Scores at the end | Source |
| --- | --- | --- | --- |
| Snow-Globe-Perplexity | 46.28 h before the review; after it 207.89 h used against an allowance of 12 h; Phase 6 still open on Dec 4 | No unit passed. Winter best round R1 7, R3 5, R4 4, jury 4 of 15 against 7 of 10. Spring R1 5, R3 6, R4 5. Summer R1 6, R3 4, R4 7. Fall R1 6, R3 6, R4 6. Globe R4 4, R5 9, R8 7. Film R4 3, R5 7, R6 6, R7 9. "Final scores": "none" | MEASURED, kit/CLOCK.json; kit/PROGRESS.md "Units" lines 64 to 76 and line 2194 |
| Warehouse-Robot-Manager | Build 34h 51m of 36h; extension 1 9h 17m of 8h; extension 2 9h 24m of 8h; 32 rounds | "No unit is at the bar of `quality.passScore` 9" in rounds 27, 30 and 32. Lowest by role in round 32: R1 6, R3 4, R4 5, R5 6, R6 6, R7 8, R8 6, R9 6. World jury fails (4 of 30 against 4 of 10 on controls); fine detail 0.72 and 0.65 against a bar of 0.8 | MEASURED, kit/PROGRESS.md line 48 and "Final scores" |
| Sun-Flower-Perplexity (v2) | 26.83 h of 30.00 h | Round 27 below the bar: critics 3 to 8 where the bar is 9; jury 16 of 70 against 38 of 65. Ended by Brandon's sign-off | MEASURED, kit/v2/PROGRESS.md line 11 and rounds |
| cyberpunk-car-perplexity | Not read as one figure | Last judged round 10: C1 29.3 against 89.7, C2 4, C3 7, C4 4, C8 8, C9 6. Pass bar waived by the owner | MEASURED, kit/PROGRESS.md around line 1361 |
| Solar-System-Perplexity | Not read | Record round 60, 211 answers; BUILD COMPLETE with two failed QA items (11 and 18). Scores not read | MEASURED for the status line, kit/PROGRESS.md "Status" |
| PC-Desktop-Builder, horology | No quality clock of this kind found | Critics by number in the session log; no final table read | UNKNOWN |

- What the pattern says. In every build with the clock and a pass score of 9, the bar was never reached, and the build ended on a round limit, the clock, or Brandon's word. Brandon, 2026-11-26 (cyberpunk kit/PROGRESS.md line 1361): "In my mind it's pretty much ready to go. The issue is our process with all the critics in the review stages seem to explode how long that takes. We might wanna make an exception in our rules for just this one project. It might be good to go as is." Sun Flower, 23 Nov 23:28: "Seems like you've been taking way too long on that."
- What he also asked for. Via Partner, 2026-11-26 (Snow-Globe kit/PROGRESS.md note 9, line 1159): "we have multiple critics that keep going essentially until a quality threshold is met". So he wants critics, and he wants them to end.
- Round limits in config, MEASURED (Snow-Globe config `quality`): `passScore` 9, `blockoutPass` 7, `blockoutMaxRounds` 2, `lookLockMaxRounds` 5, `maxRoundsPerUnit` 3, `globeMaxRounds` 2, `polishMaxRounds` 2, `filmMaxRounds` 2, `plateauRounds` 2, `recordRoundMaxRuns` 2, jury of 5 with `maxShareGap` 0.2, `crossMachineMinPsnr` 45. Budget: `runHours` 36, `afterReviewHours` 12, `statusMaxGapMinutes` 30, `toolRetryMax` 3.
- Critics that contradict each other. MEASURED (Snow-Globe "For Brandon to decide" item 8): Round 15's critic asked to undo five things Round 12's critics had asked for. Warehouse: Brandon's rule cited, "no unchanged rerenders" (kit/PROGRESS.md line 130).
- A slow single step. Brandon, 2026-11-21 (Warehouse notes): "you worked for an extremely long time over 45 minutes on a single image generation as crazy." 2026-11-25T05:08Z: "There's no way you're taking four minutes just to give me the link for this artifact?" The Builder's rule after it: a plain question of his is answered first and logged after.

For the Weather App:
- Keep the clock, but make the look lock one sculpture (for example rain over water) with Brandon's own yes on a picture as the gate, since his approval, not a 9, is what ended every earlier build. Settle each critic point once so a later critic cannot ask to undo it.
- Set the after-review allowance honestly. The Snow Globe used 17 times its allowance. Write down what happens when it runs out: stop, show, ask.
- Record the scores per unit in one table at the end, as the Warehouse did. The Snow Globe's final table still says "none".

## 9. His notes

His own words, with date, repo and path. Spelling is his.

Snow-Globe-Perplexity, kit/PROGRESS.md, "Notes from Brandon" (lines 1139 to 1165):
- 2026-11-25 14:09 UTC: "You may continue with you work until you are finished."
- 2026-11-25: "please do not use more than 10,000 tokens" (the ElevenLabs cap; 6,765 credits were spent).
- 2026-11-26 about 02:19 UTC: "Is the glass supposed to be white on all four options? I wasn't able to actually look at the inside and see how good that looks, but I've seen from the screenshots. Honestly, everything looks pretty good. I'd say go ahead and finish the app. You have my permission to take however long is needed from start to finish to get this complete. with your final deliverables, please include a screenshot for my portfolio and a looping 6 to 9 second video that starts at the screenshot. Please use the export skill for the final video 4K 60 FPS export videos with and without the prompt. Please name everything accordingly so it's easy for me to understand what's what"
- 2026-11-26 07:19 UTC: "...if you're sharing the the output links, you're not doing it in a way that stays visible to me in a chat ... More communication, and a rough draft of the video so I can get an idea of what it's going to look like"
- 2026-11-26, via Partner: posts "disappear or they post things in ways that I can't access on the mobile app"; "I would love if they output screenshots that I could actually review instead of them disappear, disappearing, as well as lower resolution videos"; "nothing should be exported with the same name".

Sun-Flower-Perplexity, kit/v2/NOTES-FROM-BRANDON.md:
- 22 Nov 2026 18:34 UTC: "whenever there's a scene chain. We have a huge frame rate drop. It will go down to like one or two frames a second when it switches the backgrounds or scenes"; "no more hard cuts"; music beats mapped so "it feels like one cohesive piece instead of this music behind a video".
- 23 Nov 2026 06:07 UTC: "You want to see like frost glistening in the sunlight and just the high detail on it."
- 23 Nov 2026 21:19 UTC: "This is honestly great! ... you have my signed off on it"; and "make sure that they giithub repo plays the video when users visit the site so I can host it on VERCEL".
- 23 Nov 2026 23:28 UTC: "Seems like you've been taking way too long on that."
- 24 Nov 2026 00:15 UTC: "update me here and text so I can read it and it won't just disappear".
- 24 Nov 2026 00:21 UTC: "I can't see the video names unfortunately".
- 24 Nov 2026 00:25 UTC: "We should not say time to my music track."
- 24 Nov 2026 00:40 UTC: "Please stop all agents. This project is done."

cyberpunk-car-perplexity, kit/PROGRESS.md and kit/addenda/002-approved-look.md:
- 2026-11-20 (addendum 002), approved: "The colors", "The colors reflecting up from the rain puddles on the ground".
- 2026-11-21 (line 435), on the car's bonnet: "the main eyesore", "way too dipped in", "awkward on the left-hand side".
- 2026-11-26 (line 1361): "In my mind it's pretty much ready to go. The issue is our process with all the critics in the review stages seem to explode how long that takes. We might wanna make an exception in our rules for just this one project. It might be good to go as is." and "Honestly, the video looks great to me."
- 2026-11-26 about 2:10 pm MT (line 1369): "there is a lot of light flickering happening... If they were syncing with the music, it would actually look a lot cooler."

Warehouse-Robot-Manager, kit/PROGRESS.md, "Notes from Brandon" (line 1690 on):
- 2026-11-21: "you worked for an extremely long time over 45 minutes on a single image generation as crazy."
- 2026-11-23T19:57Z: "the video should be really well done it should feel like the music and the video are one meant to be along with one another things happen on beat impactful moments happen also to the beat"
- 2026-11-24T05:54Z: "I'm a bit confused on the videos you output a lot of them just have the same name so I'm not sure what the differences are. What I need is for deliverables from you and let's name them like this Kestrel with and without prompt also these videos look super low quality are they're like 720 P or something? I was expecting super clear. 4K."
- 2026-11-24T18:54Z: "At the very end we get this close-up shot of the robot that looks super good. I wish we would've started with a few close-ups or had them throughout"; "I don't think the music should start on the prompt screen"; "it all has to go together starting to finish as a cohesive piece and not just a bunch of stuff thrown at you at once because the track asked for it"
- 2026-11-24T23:31Z: "Make sure we're using 11 labs to generate keyboard typing sounds that match the letters that are being typed. The generation screen should also be fairly quickly. It shouldn't take up like 15 seconds to the video. The prompt screen gets priority."
- 2026-11-24T20:58Z: "Don't stop working, but can you give me an update on exactly what's left to do?"
- 2026-11-25T05:04Z: "Please output the link this can be viewed at the artifact"
- 2026-11-27 (through the Partner chat): "Yes, you can make the review page public! All films will have public review pages. Please update whatever documentation keeps track of that so we can reference that on future builds. As a given"

Solar-System-Perplexity, kit/PROGRESS.md:
- 2026-11-23 05:57 UTC (review note): "like there's actually a place on the planet that the camera's going to".
- 2026-11-23 about 21:50 UTC (second review note): "Everything should look realistic in 3-D like it was actually there. Nothing should look flat and nothing should have any missing frames where things can move around instantly causing lag"; "this doesn't have to be super performance"; "you can make an expensive 3JS budget, especially on the sun"; "take a screen of each frame 60 times a second and export this as a perfectly smooth 4K 60 FPS video so the frames have to be there".
- 2026-11-27: "Let's just go with option a on the solar system fly through. Let's just focus on getting the 60 FPS film put together"; "No have all these repos private. It just caused a whole bunch of problems." (line 1472)

PC-Desktop-Builder, kit/addenda/02-preloader-and-warm-up.md, "Why, in Brandon's words" (retold there, not quoted; date UNKNOWN): the build looks incredible and he does not want quality stripped; it is laggy at first and on the first switch of a part; he wants a preloader, even a long one, that looks premium, and everything loaded up front.

Portfolio-Website-v3:
- Dec 2 2026, 1:23 PM (BRIEF.md line 2620): "everything should point of our sale and nothing to perplexity" ("sale" is Vercel).
- RULES.md hard line 2: "Going forward on all these projects they should never say an AI agent built it."
- Nov 26 2026 (BRIEF.md line 1455): "So the scene should always have stars and look beautiful."

For the Weather App:
- Deliverables he asks for every time: a film with the prompt opening and one without, at 3840x2160 and 60 frames a second, a portfolio screenshot, and a 6 to 9 second loop that starts at the screenshot. Every file with a name that says what it is, no two alike.
- Show him pictures and low-resolution drafts in the final message of each turn, in a form that opens on the mobile app. Answer a plain question first.
- Lag at scene changes, hard cuts, flat pictures standing in for 3D, flicker, and music that is only "behind a video" are the things he names when unhappy. Colour reflected in water and close 3D detail are the things he names when pleased.

## 10. Config patterns

One file, `config/showcase.json`, holds every number, and the kit refers to keys by name. MEASURED by reading Snow-Globe-Perplexity and Warehouse-Robot-Manager config/showcase.json.

- `units`. Snow Globe: a list of `{ id, phase, name }` (winter, spring, summer, fall, change, globe, film), with `lookLockUnit` "winter" and `buildOrderAfterLookLock`. Warehouse: `{ id, kind, phase, routes }` with kinds world, interface, film, loop.
- `keys`. One entry per approved picture: `{ id, unit, image (references/approved/...), season or shot, state, camera, format, settled: [...] }`. The `settled` lines tell critics which differences between the approved picture (-a) and the build (-b) are already ruled and not to be raised again. Snow Globe also has `settledAll` for every key.
- `quality`. Listed in section 8: pass score, round limits per kind of unit, plateau rounds, jury size and share gap, cross-machine PSNR floor. Beside it `critics` (`maxImageLongEdgePx` 1400, `contactSheetFrames` 12, `phonePreviewWidthPx` 400, `maxFilesPerMessage` 10) and `status` (`minGapMinutes` 10, `maxPictures` 4, `pictureLongEdgePx` 1200).
- `film`. Snow Globe: `fps` 60, `previewFps` 30, `defaultBpm` 100, `beatsPerBar` 4, `shutterDegrees` 180, a list of shots measured in bars. Warehouse: `fps` 30, `durationSeconds`, `stage.layoutWidth` 1440 and `layoutHeight` 810, `prompt.text` and `maxCharsPerSecond` 22, `cursor.maxSpeedPxPerSecond` 1400 and `minDwellBeforeClickSeconds` 0.25, `maxPunchIn` 3.5, `minReadSeconds` 1.2, `endCard`, `music`. Separate blocks `segments`, `filmKeys`, `loop`.
- `formats`. Snow Globe: master uhd 3840x2160, hd, preview 960x540, phone 390x844, tablet 1024x1366. Warehouse: master 1920x1080, preview 960x540 (and the 4K it later owed Brandon was not in the config).
- `tiers`. Snow Globe: draft 2, review 8, final 24 samples a frame. Warehouse: draft and review at device scale 1, final at device scale 2 with world "ultra".
- `export`. Snow Globe: mp4, h264, 20 Mbps, aac 256, a local mov in ProRes 422 HQ, and a `files` map of names. Warehouse: mp4, h264, yuv420p, 8 Mbps, `files` with patterns such as `kestrel-film-16x9.mp4`, and `music` (`gainDb` -4.5, `maxTruePeakDb` -1). Those lower-case names are the ones Brandon could not tell apart; the names he later got were "Kestrel with prompt" and "Kestrel without prompt", and the Snow Globe's are of the form "Snow Globe Seasons - With Prompt - 3840x2160.mp4" (RENDER-ON-YOUR-PC.md).
- Other blocks worth carrying: `repo` (`expectPrivate`, `maxFileMb` 45), `host` (section 7), `live` and `perf` (section 6), `budget` and `sandbox` (`stepTimeoutMinutes` 10, `chunkBudgetMinutes` 7, `maxRenderProcesses` 1, `maxFramesOnDisk` 450, `maxAgents` 16, `criticSlots` 6), `deliver.master` (`format` uhd, `chunkFrames` 30, samples per film).
- The config blocks of cyberpunk-car-perplexity and Sun-Flower-Perplexity: not read.

For the Weather App:
- Keep one `config/showcase.json` with these block names so the kit's skills and tools work unchanged. Add what is new as its own blocks: the weather kinds as `units`, the three sizes in `formats` and `live`, the data source, the map layers.
- Put the final delivery in the config from the start: master 3840x2160 at 60, and `export.files` with the plain names Brandon reads ("Weather App - With Prompt - 3840x2160.mp4" and so on).
- Write `settled` lines for every approved picture as soon as he approves it, so critics stop asking for what he already ruled.

## 11. Galactic War: low-resolution videos early, filled in as the build went

Repo Galactic-war (private), commit f3e47bf. Line numbers are of that commit.

What the kit set up before the build started:

- MEASURED, kit/08-BUILD-ORDER.md line 74, "Phase 1 · The map, the shot plan and the animatic": "The film's timing exists, on the real music, before anything is built in 3D. Brandon sees the whole film as pictures here for the first time. The build does not stop for him." Step 9 of that phase: "Post a status with two frames of the animatic shown inline and the review page link. Say that the animatic is the film's timing on the real music, made from the approved pictures and from working pictures that are not yet approved by anyone, and that the build is continuing."
- MEASURED, kit/05-ARCHITECTURE.md line 235: "`npm run animatic` needs no 3D. It lays pictures on the cut list, each shot showing its scene key if it has one, otherwise its working key, otherwise the nearest scene key, with a slow push, in `formats.preview` at `film.previewFps`, with the mix that exists. A small label in one corner names the shot. The animatic is the only place a label appears over a picture."
- MEASURED, kit/08-BUILD-ORDER.md lines 104 to 115, Phase 2 (Engine and blockout): "The whole film plays from its first frame to its last before anything is finished. Everything in this phase is a stand-in except the cameras, the timing and the staging." Step 2: "Block the world out: a plain sphere for the star, plain blades in their orbits for the shields, plain boxes with the right silhouette and size for each ship class, points for small craft, plain shapes for the graveyard, plain streaks for weapons, each part in one flat tone inside `quality.standInLevels`". Step 10: "From the final build of this phase: render the blockout film at the `draft` tier with `npm run film`, in `formats.preview` at `film.previewFps`, with the mix." Step 11: "Publish and post the status with the whole film sheets and the link, saying that the whole film now plays as a blockout."
- MEASURED, kit/05-ARCHITECTURE.md line 203: "The preview film: `formats.preview` at `film.previewFps`, which is every frame whose index is a multiple of `film.fps` divided by `film.previewFps`, encoded at `export.preview.bitrateMbps`. Its name is `export.files.preview`."
- MEASURED, config/showcase.json: `formats.preview` 960x540; `film.fps` 60, `film.previewFps` 30 (so every second frame); tiers `draft` 1 sample, `review` 2, `final` 4; `export.preview.bitrateMbps` 3; preview file name `galactic-war-preview.mp4`; `sandbox.previewFilmMaxHours` 1.
- MEASURED, AGENTS.md lines 90 to 92: "A unit goes to its first round as soon as none of the parts it uses is a stand-in." "A stand-in is never logged away, never relabelled and never shipped." "In Phase 2 everything is a stand-in on purpose."
- STATED (read in the earlier pass, not looked at again), kit/08-BUILD-ORDER.md Phase 5 step 7 and Phase 6: the preview film is drawn "at the highest tier whose time `npm run budget` says fits `sandbox.previewFilmMaxHours` when split across render agents, and never below `draft`", and "It always exists before anything larger is started."

So the first video came in Phase 1 (pictures on the cut list, no 3D), and the first video of real 3D in Phase 2 (stand-in shapes, real cameras, real timing, real music).

What happened, with times:

| Step | When (UTC) | What it was | Label |
| --- | --- | --- | --- |
| Phase 0 | 2026-11-25 22:08 to 23:18 | Ground truth | MEASURED, kit/PROGRESS.md "Phases" table (line 48) |
| Animatic | Phase 1, 23:18 to 00:33 | "the animatic is 960x540 at 30 frames a second with 4111 frames and the mix as its sound, 137.033 s"; 39 shots; 31 working keys made by eight picture agents in about 11 minutes | MEASURED, same table (line 49) and "Running agents" (line 3206) |
| Blockout film | Phase 2, 00:33 to 05:24 Nov 26 | Whole film as stand-in shapes; "rendered on five helper machines, about 820 frames each, and joined on the Builder's machine" | MEASURED, decision 73 (line 591) |
| Rough cut 1 | shared 07:22 Nov 26 | The Phase 2 preview film sent in chat as a video file, "rough cut 1 (stand-in shapes, 2 min 17 s)" | MEASURED, decision 101 (line 619) |
| Rough cut 2 | about 17:46 Nov 26 | The same film with built parts; three helpers, 94 chunks, "MEASURED 3.6 to 4.4 s a frame on their VMs" | MEASURED, decision 177 (line 700); the 17:46 time is from my earlier reading of decision 180 and was not looked at again |
| Preview 03 | Nov 26 evening | One scene only (the standoff), `preview` format, `draft` tier, 30 frames a second, three chunks of 30, 60 and 57 frames | MEASURED, line 3276 |
| Preview 54 | Dec 1 | Whole film, "39 shots, 4,111 even frames at 960x540 draft by the ten film share helpers and the join checker, about 85 minutes" | MEASURED, line 1455 |
| Preview 55 | Dec 1 | Whole film "at 960 by 540 and the draft tier, every second frame (30 frames a second, 4,111 frames), with the film's music" | MEASURED, line 1497 |

So the animatic existed about 2.5 hours after the build started and the first whole-film 3D video about 7 hours after. But Brandon did not see a video file until he asked. His words, 2026-11-26 07:19 UTC, kit/PROGRESS.md line 1553: "How do you use drawn our tour for recording to put together a lower resolution video to keep track of progress? Would love to see it. Also, if you’re sharing the the output links, you’re not doing it in a way that stays visible to me in a chat where I can access and take a look at your progress." The kit had put the animatic and the blockout on a review page and inline; the video file in chat came only after this note (decision 101).

How a later preview filled the gaps:

- MEASURED, decision 73 (line 591): "The film tool reuses a chunk only when its record names the same engine, unit and group hashes, so a chunk from another build cannot enter the film." The cut list, cameras and music stay the same from Phase 1 on; a part moves from `stand-in` to `built` in `parts/PARTS.json`; only the chunks whose scene changed are drawn again and the film is joined again.
- MEASURED, kit/PROGRESS.md line 75: at the Phase 2 gate 53 parts were `stand-in`; at 08:15 UTC Nov 26, "53 parts, 18 `stand-in`, 35 `built`".
- MEASURED, decision 101 (line 619): "rough cut 2, the same film with the built parts, is rendered at preview size on helper machines as in decision 73 and shared as a video file as soon as a frame costs about 5 s."

Naming, numbering and how often (decision 184, line 714, 2026-11-26 19:00 UTC, on Brandon's instruction through Partner), MEASURED:

- "Attached files are named `Galactic War - <what it is> - <resolution>`, no two alike. Stills are numbered from 01. Rough cut 1 and rough cut 2 were previews 01 and 02 under their older names; rough cut 2 is attached again under the new name until a newer preview exists."
- "A preview video is made at each milestone, on helper agents, not at every status."
- "From status 55 a status is a delivered message that ends the turn, with 2 to 4 pictures attached as files and the newest finished preview video."
- Previews reached number 55 by Dec 1 (MEASURED, line 1497): about ten a day on average. Many were one scene, not the whole film.

What a preview cost to draw (software drawing, no graphics card), MEASURED, kit/PROGRESS.md "Render budget" (line 301), 2026-11-26, standoff scene, Builder VM with 2 cores:

| Format | Draft frame | Review frame | Final frame |
| --- | --- | --- | --- |
| preview 960x540 | 8.57 s | 14.95 s | 27.72 s |
| hd 1920x1080 | 20.00 s | 37.71 s | 73.13 s |
| uhd 3840x2160 | 66.34 s | 118.71 s | 223.46 s |

A whole-film preview (4,111 frames) took about 85 minutes with ten helpers late in the build (Preview 54). STATED from my earlier reading of the same section: the budget tool estimated 10.2 hours of machine time, 61 minutes across 10 agents.

His reaction, 2026-11-26 about 19:55 UTC (12:55 PM Mountain), line 1558: "Hey, I just wanna point out that I watched your preview video. I'm super excited about this project. It's coming together really nicely. I know that nothing probably meets the quality of bar visually yet but I do wanna say that you're doing a great job and please continue working on this."

For the Weather App:
- Copy the three steps as written: an animatic from pictures on the real music in Phase 1, a whole-film blockout of stand-in shapes in Phase 2, then the same film redrawn scene by scene as parts are built. Use 960x540, 30 frames a second, the draft tier.
- Send every preview to Brandon as a video file attached in chat, from the first one, numbered and named `Weather App - Preview NN <what it is> - 960x540`. The Galactic War kit did not say this and he had to ask.
- Keep the cut list, cameras and music fixed from the animatic on, and draw only changed scenes again, on helper machines. Budget about 4 to 9 s a frame at this size on a sandbox; a rain or glass scene may cost more and should be measured in Phase 0.

## 12. Gaming PC Builder: the portfolio loop

The short answer: the loop exists, but how it was made is not in either repo.

- MEASURED: the loop file is `public/media/work/pc-builder-loop.mp4` in Portfolio-Website-v3 (43dde87), 3,672,684 bytes by GitHub's file list. I did not open it (videos are skipped by the brief), so its true length, what it shows and whether the interface is in it are UNKNOWN to me.
- MEASURED, Portfolio-Website-v3 LOG.md line 2697 (entry "2026-11-23 · Real projects begin: the Desktop PC Builder is in"), the brief each project's session answered: "`<slug>.webp` or `-card.webp` (1600 by 800, the loop's first frame), `-loop.mp4` (1600 by 800, 6 to 10 s, no audio, seamless, under about 4 MB), `-video.mp4` (1920 by 1080, no audio, faststart), `-poster.webp`, `-1.webp` and on, each with alt text and a caption."
- MEASURED, same entry, line 2698: the PC Builder's files came "from `~/Desktop/portfolio-loop/` (its `pc-builder-entry.md` has every fact with its source)". That folder is on Brandon's Mac, not in a repo.
- MEASURED: PC-Desktop-Builder (eeef3a3) holds no video file and no file with "portfolio" or "loop" in its name (tree list). So the cue list or config block behind the loop, what it cycles through, how long each part lasts and how the last frame meets the first are UNKNOWN from the repos.
- STATED, Portfolio-Website-v3 BRIEF.md line 3239, Brandon's words (Nov 23): "This was actually built with Claude code however, I made the video with perplexity." This is about the page video; which tool made the loop is UNKNOWN.
- MEASURED, Portfolio-Website-v3 BRIEF.md line 3235: "On a card, the picture is the first frame of a short loop, and the loop plays while the pointer is on the card". Line 1742, his words (Nov 28): "everything will follow that formula: screenshot, a looping video on hover, and then a film on the project page".

What the PC Builder repo does record that is closest:

- MEASURED, PC-Desktop-Builder kit/PROGRESS.md line 425 (2026-11-13), the demo reels he asked for: "a playable desktop demo for a social video with the interface in view, the asterisk opens a menu of demos, each starts on Prism spinning, cuts through the builds while spinning with no build animation, zooms in close on board, memory, cooler, fans and card, then single parts such as the Z7, a mix of white and dark builds, three or four to pick from, 45 to 60 seconds". Four reels: "Spin and cut (53.5 s ...)", "Power on (58.5 s ...)", "Apart (54.5 s ...)", "In the studio (56.5 s ...)".
- MEASURED, same file line 276: "the reels are data in src/world/reels.ts and a Director in src/world/director.ts plays them on the clock against the World (hard cuts, camera set every frame)". A first cut between builds stalled 270 to 590 ms until the part cache was raised to 2 GB while reels are up.
- STATED from my earlier reading of `src/world/reels.ts`: a reel is a list of shots (`dur`, `set`, `cam`, `beats`); single-part shots run 4 to 5 s each.
- MEASURED, same file line 262: "Showcase tour: one closed smooth path through key frames built from the rig's views ..., 29 s a loop". kit/04-WORLD.md line 195: "A loop of slow moves: a wide arc, a push toward the card, a rise past the cooler, a pass along the fans. Six to eight seconds each."

For the Weather App:
- Build the card loop to the portfolio's own spec: 1600 by 800, 6 to 10 s (he asked for 6 to 9), no audio, seamless, under about 4 MB, and a `-card.webp` that is the loop's first frame.
- Put the loop in the config as a cue list on the film clock (which screens or 3D objects, seconds each) and make the last frame equal the first by construction, then check it with a frame difference. No earlier build recorded how it did this, so it has to be proven here.
- Ask Brandon once whether the interface should show in the loop. His PC Builder demos had "the interface in view", but for the loop itself this is UNKNOWN.

## 13. The supplied music file

Where the audio is, repo by repo (MEASURED from each repo's file list at the commit read, unless marked):

| Repo | Public or private today | Audio files in the repo | The rule and its date |
| --- | --- | --- | --- |
| Galactic-war | private | 1: `audio/supplied/galactic-war-2.mp3` (the supplied music) | AGENTS.md line 239: "The music is `music.file`. It is committed in the repo, put there by the kit's author on Brandon's word. It is royalty-free and cleared by Brandon for this project. That is settled." Repo created 2026-11-25; the line is in the kit as first written, as far as I read. Line 246: "Sound effect files are committed only while the repo measures private. While it measures public, only their text records are committed". Line 247: "A film file carries the music. Only one such file is ever committed: the site film." |
| Warehouse-Robot-Manager | private | none | `.gitignore` lines 10 to 16: "# The film's music is not in the repository: its licence is unknown. The map and the cue sheet are." then `*.mp3`, `*.wav`, `*.flac`, `*.m4a`; "# The cut with the music is delivered beside the repository, never in it." Config names the file `Robot-warehouse-Audio.mp3`. Date of the rule UNKNOWN (the build ran Nov 21 to 23) |
| Sun-Flower-Perplexity | private | none | Config `music` holds the title "Wonders of the Earth", its sha256 and `config/music/map.json`, so the map is committed and the file is not. The sentence that rules it was not found |
| Snow-Globe-Perplexity | public | 9 mp3 under `public/audio/` (four ambience, four music, one sprite) plus `index.json` | No supplied music; these are generated. `.gitignore` ignores `audio/**/*.wav`, `.mp3`, `.m4a`, `.flac`, `.pcm` (the source takes) and `.vercelignore` leaves out `/audio/`. My earlier reading of its kit/PROGRESS.md ("For Brandon to decide", item 2) was that no generated sound file was committed while the repo was public; the tree today holds the nine shipped files. I did not find which decision changed it, and did not look at that item a second time |
| cyberpunk-car-perplexity | private | 16 under `audio/music/` (generated tracks, wav and as-delivered mp3) | Rule not found in AGENTS.md |
| Solar-System-Perplexity | public | 6 mp3 under `audio/music/` (generated) | Rule not found |
| PC-Desktop-Builder, horology, Drawn-Frame-Recorder | private | none | No sound in these |

The separate private sound repos:

- MEASURED by GitHub's list of his repos today: `Desert-Tomb-Expedition-Sound` (private, created 2026-12-03), `Swamp-Temple-Expedition-Sound` (private, created 2026-12-03), `The-Carcass-Private` (private, created 2026-11-30). I did not read inside them.
- The newest written rule is in Desert-Tomb-Expedition (public repo, commit 368f20b). It is not on the brief's list; I read its kit sparsely because this question and question 16 could not be answered from the listed repos. MEASURED, kit/12-SOUND.md "10. Where the sound files live": "The manager's call (Dec 2, 2026). It holds until Brandon has answered the question of where generated sound may live." "The rule: \"No generated sound is committed to this repo as a file of its own, and none is published at an address by itself.\"" The reason given is ElevenLabs' creative terms, Exhibit 4, section 2: you may not "make Output available as isolated audio files or samples".
- MEASURED, same file line 141, for a file Brandon supplies: "A file he supplies is treated as cleared [HOUSE-RULES.md rule 16]. No licence question is raised. It is kept under `music.sourceDir`, in the private sound repo and not in the public one (section 10). The original file is kept untouched there; a trimmed or extended copy is saved as a new file beside it."
- MEASURED, Desert-Tomb-Expedition `.gitignore` lines 1 to 3: "# Generated sound is never in this repo (kit/12-SOUND.md, 10. Where the sound files live)." then `audio/private/` and `public/audio/`.
- MEASURED, same section: "A deploy made from the public repo alone builds a silent world, and that is not a startup failure. How Brandon's own hosting gets the packs waits on his answer".

What decides it, in one line: whether the repo is public. Private repo, supplied music committed on his word (Galactic War, Nov 25). Public repo, music and generated sound kept in a private `<Repo>-Sound` repo cloned at `audio/private/`, with only text records in the public one (Desert Tomb, Dec 2).

MEASURED by the same GitHub list: a repo named `Weather-App` exists, created 2026-12-04, and is public today.

For the Weather App:
- The Weather-App repo is public today, so by the Dec 2 rule the supplied music goes in a private sound repo (or the repo is made private first, as Galactic War was). Settle which before Phase 0 and write it in AGENTS.md with the date.
- Commit the music's sha256, its beat map and the cue sheet in the build repo either way, so the film timing can be rebuilt without the file.
- A film file with the music mixed in may be published; a sound file on its own may not, if any of it is generated. Note that a Vercel deploy from a public repo alone will then be silent unless the packs are supplied another way.

## 14. The status rhythm

| Repo | Longest gap | Shortest gap | Pictures per status | Wake-up loop | Label |
| --- | --- | --- | --- | --- | --- |
| Snow-Globe-Perplexity | 30 min (`budget.statusMaxGapMinutes`) | 10 min (`status.minGapMinutes`) | up to 4 (`status.maxPictures`), long edge 1200 px | none found in the kit | MEASURED, config/showcase.json lines 367 to 369 and 391; AGENTS.md line 135 |
| Sun-Flower-Perplexity | 30 min | 10 min | up to 4, 1200 px | none found | MEASURED, config lines 417 to 419 and 436; AGENTS.md line 114 |
| Warehouse-Robot-Manager | 30 min | 10 min | up to 4, 1200 px | none found | MEASURED, config lines 1046 to 1048 and 1065; AGENTS.md line 124 |
| Solar-System-Perplexity | not found by my search | 10 min | up to 4 | not read | MEASURED for the two found, config lines 259 and 260; the rest UNKNOWN |
| Galactic-war (kit, Nov 25) | 30 min | 10 min | up to 4, 1200 px | none in the kit; build agents had a heartbeat | MEASURED in the earlier pass, config and AGENTS.md lines 151 to 164 |
| Galactic-war (from Nov 26, decision 184) | 30 working min | not restated | "2 to 4 pictures attached as files and the newest finished preview video" | "a hidden follow-through wakes this thread every 15 minutes (96 times a day)" | MEASURED, kit/PROGRESS.md line 714 |
| Desert-Tomb-Expedition (kit, Dec 1 and 2; not on the brief's list) | 30 min (`work.statusMaxGapMinutes`) | 10 min (`work.statusMinGapMinutes`) | attached as files; the number was not read | one repeating wake-up every 30 min, set in Phase 0 | MEASURED, config lines 89 and 90; AGENTS.md lines 134, 165, 168 |
| cyberpunk-car-perplexity, PC-Desktop-Builder | UNKNOWN | UNKNOWN | UNKNOWN | UNKNOWN | no rule found by search |

The lines themselves:

- MEASURED, the same sentence in Snow Globe, Sunflower and Warehouse AGENTS.md: "The rhythm. Post a status at least every `budget.statusMaxGapMinutes` of working time, in every phase, including while a long job runs or agents are working. Also post one at the end of every round, at every finished unit and at every phase gate. Outside those moments, do not post more often than every `status.minGapMinutes`. He wants a steady stream, not a flood."
- MEASURED, Galactic-war kit/PROGRESS.md decision 184 (line 714, 2026-11-26 19:00 UTC): "From status 55 a status is a delivered message that ends the turn, with 2 to 4 pictures attached as files and the newest finished preview video. This replaces \"A file attachment on its own does not count\" and \"Post it and carry on in the same turn\". The inline display is no longer made: he cannot open it on his phone and it costs minutes." And: "So that the build goes on by itself, a hidden follow-through wakes this thread every 15 minutes (96 times a day) ... It is paused while the build waits on Brandon and deleted at BUILD COMPLETE". Also there: "Whether a detached job outlives the end of a turn is UNKNOWN until the first wake: every job writes an `ended` line".
- MEASURED, Desert-Tomb-Expedition AGENTS.md line 134: "The wake-up: the lead sets one repeating wake-up in Phase 0, before the first status, every `work.statusMaxGapMinutes` minutes ... When it fires and nothing is running, read `kit/PROGRESS.md` and carry on. It is paused only at the three waits at the end of this list. It is started again when the answer comes, and removed when `BUILD COMPLETE` is delivered." Line 168: "Rhythm: no more than `work.statusMaxGapMinutes` minutes between statuses and no less than `work.statusMinGapMinutes`, plus one at every finished unit, round end and phase gate. The wake-up keeps this going". Line 165: "Every status is a delivered chat message with its pictures and videos attached as files. Pictures in a working view or inline widget do not count [HOUSE-RULES.md rule 4]."
- STATED from my earlier reading of Galactic-war AGENTS.md: "Never hold a picture back because it looks bad. A bad picture seen early is the point."

For the Weather App:
- Keep 30 minutes longest, 10 shortest, 2 to 4 pictures at 1200 px, attached as files, plus the newest preview video.
- Set the repeating wake-up in Phase 0 before the first status, pause it only while waiting on Brandon, remove it at BUILD COMPLETE, and keep its state on one line in kit/PROGRESS.md.
- A status ends the turn. Long jobs must be started detached or on helpers first, each writing an `ended` line, because a wake may find the job gone.

## 15. The live address

Who connects the repo to Vercel the first time: Brandon, by hand, by the words of every kit I read. No record I read shows a build connecting or deploying to Vercel itself.

- MEASURED, PC-Desktop-Builder kit/10-KICKOFF.md (about line 66): "2. Import it into Vercel on the free plan. No settings to change and no environment variables." "The Partner can walk you through both. Vercel's free plan is meant for personal, non commercial projects, which a portfolio piece is." docs/partner.md line 59: "3. In Vercel, import the repository. The settings in `vercel.json` are already right. There are no environment variables."
- MEASURED, Warehouse-Robot-Manager kit/05-ARCHITECTURE.md line 278: "Brandon hosts the finished product on Vercel from this repo. You cannot deploy there and do not try." kit/10-KICKOFF.md line 102: "In Vercel, import this repo as a new project and deploy. It needs no settings. ... The planning chat can also connect it for you." Whether the planning chat ever did is UNKNOWN.
- MEASURED, Snow-Globe-Perplexity kit/10-KICKOFF.md line 152 (what is true after the build): "The repo is connected to Vercel, and the address opens the globe for anyone to shake." Galactic-war kit/10-KICKOFF.md line 185: "Connect the repo to Vercel and it deploys with no settings."
- MEASURED, Desert-Tomb-Expedition kit/addenda/001-hosting-pushes-opener.md (Dec 2, 2026, not on the brief's list), rule 27: "It is UNKNOWN whether a chat is able to deploy to Brandon's Vercel at all. No one tries it with a credential that he has not handed over himself, and the build asks him for none." Rule 28: "The build asks him once to connect a Vercel project to this repo, at Review stop 3, as exact steps in plain words. The steps leave every setting as Vercel proposes it, the Root Directory above all". Rule 30: "Nothing of this build is put up on Vercel before his go."

What the build does while no live address exists, and the stand-in host:

- MEASURED, Snow-Globe-Perplexity kit/05-ARCHITECTURE.md lines 296 to 300 (earlier pass) and Desert-Tomb-Expedition kit/05-ARCHITECTURE.md "Hosting and the live address": two hosts. "While the build runs: the build chat's own app hosting, so Brandon can open the world from the thread." "Afterwards: Vercel." Galactic War's review page and film page were Perplexity app links of this kind (earlier pass).
- MEASURED, the same addendum, table under Part A, after Brandon's words of Dec 2 (quoted in section 7): while the build runs, "The working address, on the build chat's hosting (`host.whileBuilding`), private"; at delivery, "The live address, on his Vercel (`host.after`), open to anyone", and the review page "on his Vercel, a page of the same site".
- MEASURED, the same addendum, rule 32: "`BUILD COMPLETE` never waits for Vercel, whatever is missing: his go, a build there that passes, a look there that opens, or a route for the film." Rule 33: the lead writes "`Vercel pass owed`" on the "Live address" line of kit/PROGRESS.md. Rule 34: "The portfolio package is never sent with a Perplexity address in it. It waits for the Vercel pass." Short list at the top: "`README.md` never names a Perplexity address".
- MEASURED, rule 31: "Whether a project is connected is read at GitHub, with no Vercel credential: Vercel writes a deployment or a status on the commits it builds."
- MEASURED, rule 23 and Desert-Tomb-Expedition `vercel.json`: two locks so that connecting puts nothing up by itself: `"git": { "deploymentEnabled": false }` and an `ignoreCommand` that lets a build run only on `main` when the commit message holds the whole line `Vercel-Deploy: desert-tomb-expedition marked-by-lead`. The addendum says of this: "this is as Vercel's pages have it and has not been tried" (rule 29). Whether it worked on a real connect is UNKNOWN.

For the Weather App:
- Plan for Brandon to import the repo in Vercel by hand, once, from exact plain steps, at a named moment. Read at GitHub (deployments and statuses on commits) whether a project is already connected in Phase 0.
- Until then use the build chat's own hosting as a private working address only. Put no Perplexity address in README.md, the package or anything a visitor follows, and do not let BUILD COMPLETE wait on Vercel: log "Vercel pass owed".
- If the kit ships the two `vercel.json` locks, say plainly that they are untested, and check the repo builds on a clean clone with no settings.

## 16. The missing comparison pictures (quality-bar rules 28 and 37)

Which kits this touches:

- None of the kits on the brief's list was written on or after Nov 27, 2026. MEASURED from GitHub's list, the repos were created: horology Oct 30, PC-Desktop-Builder Nov 10, cyberpunk-car and Solar-System Nov 19, Sun-Flower Nov 20, Warehouse Nov 21, Snow-Globe Nov 23, Galactic-war Nov 25. (studio-workflow itself was created Nov 26. Drawn-Frame-Recorder, Nov 26, is a tool and brandon-church-how-its-made, Dec 3, is a site; neither has a quality-bar file that I found.) MEASURED: a search of every file I had checked out in those repos for `anchors/`, `studio-workflow` and "scale test" found nothing. Those kits scored each unit with critics against Brandon's approved pictures in the repo (for example Galactic-war kit/PROGRESS.md line 1331: a film sheet "LOOKED AT against `references/approved/scenes/scene-aftermath.png`"), with no Delivered and Sent back sets.
- To answer the question I read one newer kit that is not on the brief's list: Desert-Tomb-Expedition (public, created Dec 1, commit 368f20b of Dec 4). It says its reading is "as the VR Poker kit has it"; I did not read VR-Poker or Swamp-Temple-Expedition.

What the Desert Tomb kit says (kit/07-QUALITY-BAR.md, "The critics", lines 175 to 198), MEASURED:

- "MEASURED at planning (Dec 1, 2026): `studio-workflow` at commit f3d58b2 has no `anchors/` folder. The Delivered and Sent back pictures of rule 28, the held-out pictures of rule 37 and `anchors/SENT-BACK.md` of rule 44 do not exist."
- "Phase 0 looks again at the newest commit." "If the folder is there: copy it to `kit/anchors/`, ask the manager in one line which four and four this project uses, run the test of rule 37, and score by rules 28 to 36 as written." "If it is not there, which is expected: rule 37 says what to do. Say so in the first status, and until the sets exist use rule 35 and Brandon's eye. The rest of this section is how this project does that. It is the planner's reading of rule 37 (Dec 1, 2026), as the VR Poker kit has it."
- Under "Until the sets exist": "A score is made by ranking a still among the comparison pictures [quality-bar.md, rules 31 to 33]. Without them the scale cannot give a 7 or more, so no unit is given more than 6."
- "A unit with a stand-in anywhere in it is recorded 4. A unit with no stand-in and an open severe fault is recorded 6 [quality-bar.md, rule 35]."
- "A unit with no stand-in and no open severe fault is recorded `6, clear`. This 6 is not a score from the scale. It is the planner's stand-in (Dec 1, 2026), so that a status always carries a number and the number never reads as a pass."
- "`clear` means the reviewers have nothing severe open against the unit and it is waiting for Brandon's eye."
- "Every status that gives a number says in one line that the 6 is a stand-in and not a pass."
- "A rule that moves work on when a unit \"reaches 7\" or \"reaches the bar\" is read as \"is `clear`\"". "A rule that finishes something is not met by `clear`".
- "Only Brandon's word finishes a unit. When he says in his own words that it looks good, write `Accepted by Brandon` beside it, with his words and the date [HOUSE-RULES.md, 3c]."
- "A gain, for rules 16 and 17, is what rule 16 says: a higher score or fewer open severe faults. ... Here a higher score can only be the step from 4 to 6 when the last stand-in goes. After that, a gain is fewer open severe faults." Two rounds with no gain: change how the unit is made; two more: the unit is `parked`.
- kit/08-BUILD-ORDER.md line 50 (Phase 0, step 9): "Run the quality scale test in kit/shared/quality-bar.md, rule 37. It never blocks the build. MEASURED at planning: studio-workflow at commit f3d58b2 has no `anchors/` folder, so the test cannot run as written. Follow `kit/07-QUALITY-BAR.md`, The critics."

Where its comparison pictures came from meanwhile: not from `anchors/`. Each unit was shown and judged beside Brandon's own approved picture for that scene or, where no picture stands at that camera, beside its look targets. MEASURED, AGENTS.md line 176: "A unit is shown beside its picture, side by side and unmarked. A unit whose test view stands at no picture's camera ... is shown as its still beside its look targets, not as a camera match".

What its Phase 0 recorded (kit/PROGRESS.md), MEASURED:

- Line 733: "Dec 2, 2026, 7:22 PM MT: step 9 of Phase 0, the test of the scale. MEASURED at 7:19 PM MT: `studio-workflow` at its newest commit (`7921650`, Dec 2, 2026, 1:03 PM MT) has no `anchors/` folder. So the test of rule 37 cannot run: there are no Delivered and no Sent back pictures to score. As `kit/07-QUALITY-BAR.md`, The critics, has it, and as the manager's mail of 7:18 PM MT says again: until the sets exist, rule 35 and Brandon's eye. No unit is given more than 6. A unit with a stand-in is recorded 4, one with no stand-in and an open severe fault 6, one with neither `6, clear`. That 6 is a stand-in and not a pass, and every status that gives a number says so in one line." The entry ends: "The test never blocks the build."
- Line 2035: "`kit/shared/` was copied from `studio-workflow` at commit `f3d58b2`. MEASURED Dec 1, 2026: that commit has no `anchors/` folder, so the comparison pictures of quality-bar rule 28 do not exist (`kit/07-QUALITY-BAR.md`, The critics)."
- Line 822 (the manager's mail of Dec 2, 7:18 PM MT): the stand-in reading holds "until a commit of `studio-workflow` with `anchors/` is mailed".

So the scale test recorded one thing only: that it could not run. No scale was ever checked, and no unit in that build can carry a 7 or more until the folder exists or Brandon says a unit looks good.

For the Weather App:
- Expect `anchors/` to be missing still (7921650 is the newest commit named in any record I read). Write the same "Until the sets exist" reading into the kit's 07 file: stand-in 4, open severe fault 6, otherwise `6, clear`, never a pass, and only Brandon's word finishes a unit.
- Have Phase 0 look at the newest studio-workflow commit, log what it found in one dated line, and never block on it.
- Because no number can pass, give Brandon's eye its chance early and often: the review stops and the numbered preview videos of section 11 are the real quality gate, shown beside his approved pictures.

## Not done

- Questions 11 to 16 were added from /root's later mails. For them I also read, sparsely, Galactic-war (f3e47bf) and Desert-Tomb-Expedition (368f20b). Desert-Tomb-Expedition is not on the brief's list; it was read only for questions 13 to 16.
- Question 12: the loop video itself was not opened (media is skipped), and the folder it was made in is on Brandon's Mac.
- Question 13: the three private sound repos were seen in GitHub's list only; nothing inside them was read. Why Snow Globe's nine shipped mp3 files are in its public repo today was not traced.
- Question 14: cyberpunk-car, PC-Desktop-Builder, horology and Solar-System's longest gap were not found. The number of pictures in a Desert Tomb status was not read.
- Question 16: VR-Poker and Swamp-Temple-Expedition, which carry the same reading, were not read. `kit/shared/quality-bar.md` itself (rules 28 to 37) was not read; the rules are given here only as the Desert Tomb kit quotes them.
- A few Galactic War lines in section 11 marked "earlier pass" or "earlier reading" were read before my notes were shortened and were not looked at a second time.
- Solar-System-Perplexity: only the status, the first two review notes and the local render lines were read. Its render budget, look lock, final scores and `handoff/LOCAL-RENDER.md` were not.
- Portfolio-Website-v3: RULES.md and vercel.json read; BRIEF.md by search only; PLAN.md, QUALITY.md and LOG.md not read.
- PC-Desktop-Builder: only addendum 02, the measurements and the glass lines. Its quality levels and its architecture file were not read.
- horology: docs/12-sizzle-reels.md and docs/03-object.md were not read beyond a search for glass.
- cyberpunk-car-perplexity and Sun-Flower-Perplexity: config/showcase.json, vercel.json (cyberpunk) and `.vercelignore` not read. The cyberpunk clock total was not read.
- Snow Globe: `tools/hostcheck.mjs` and `tools/strict.mjs` source not read (their results were read in kit/PROGRESS.md). "Declined issues" read in part only. The final ruling on the lost-context cause (item 295) was not followed to its end.
- Almost no source code was opened: only `src/world/reels.ts` and the two reel scripts in PC-Desktop-Builder, for question 12. Every other claim about code is from the build records.

## Could not find

- A measured frame time on a MacBook Pro, or on any Apple graphics card, for any film.
- A measured frame rate on a real iPhone or iPad for any app. "Probe results: none" in the Snow Globe.
- Proof on a real Apple card that the white glass mend holds.
- Any unit in any build that reached the pass score of 9.
- A sky driven by the true position of the sun and moon for a place, date and time.
- Any earlier build of: rain threads in glass falling into still water, lightning inside a glass cloud, fog as a subject, a rainbow, a cast-glass relief map, a 3D storm.
- A build chat's own check of a real Vercel deploy (the builders could not deploy; they checked a clean clone build).
- The date and exact words of Brandon's note behind the PC Builder preloader (the file retells it).
- The cue list, config block or tool behind the Desktop PC Builder's portfolio loop, its true length, what it cycles through and how its last frame meets its first (the loop file is in Portfolio-Website-v3; the folder it was made in is on Brandon's Mac).
- An `anchors/` folder, or any Delivered and Sent back comparison pictures, in any repo I read. In the one kit new enough to have the rule (Desert-Tomb-Expedition), the Phase 0 scale test (rule 37) could not run.
- A record of any chat deploying to Brandon's Vercel, or of the two `vercel.json` locks being tried on a real connect.
- The decision that put Snow Globe's nine shipped sound files into its public repo.
