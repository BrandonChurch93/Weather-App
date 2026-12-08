# The glass lab: the heavy test scene and the glass route

Phase 0, steps 17 and 18 of `kit/08-BUILD-ORDER.md`. Written Dec 5, 2026, Mountain Time. Every number is labelled MEASURED, STATED or UNKNOWN.

## How it was measured

- Machine: the cloud sandbox, 4 processor cores, 7 GB of memory, no graphics card. Node 20.20.2. MEASURED.
- Browser: the machine's own headless Chromium (Playwright's chromium-1255 already on the disk; nothing was downloaded), driven by `playwright-core` 1.65.2. three.js r187 (0.187.0), Vite 8.4.1.
- Launch flags: `--use-angle=swiftshader --use-gl=angle --enable-unsafe-swiftshader --ignore-gpu-blocklist --enable-webgl --disable-gpu-vsync --headless=new`
- Renderer string WebGL reports: `ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (Subzero) (0x0000C0DE)), SwiftShader driver)`; vendor `Google Inc. (Google)`; version `WebGL 2.0 (OpenGL ES 3.0 Chromium)`. MEASURED. The picture is drawn in software.
- Float targets found on this machine: EXT_color_buffer_float, EXT_color_buffer_half_float, EXT_float_blend, OES_texture_float_linear. MEASURED.
- A time is the wall time of one `render()` call ended by a one-pixel read-back, which forces the frame to finish. Each run draws three frames (two at 3840x2160); the first is given apart because it holds the shader build, the number in the tables is the median of the rest. The clock is in the harness page, never in the world.
- Run to run the same setting moves: at 2816x1584 the no-glass frame took 4.39 s in one round and 4.93 s in the next (the second while another command ran on the machine). MEASURED. A difference of a few percent between two routes is not a finding.
- Other agents work on this machine at the same time. Desktop at level low took 0.98 s in the tier run and 1.03 s, 1.41 s and 2.13 s in three later repeats while other work ran. MEASURED. The tables are the runs as they came; none was picked.
- Run again with `npm run glass:measure` (all), or `npm run glass:measure -- only=routes`, `only=frames`, `only=tiers`. One still: `npm run glass:shoot -- name=x size=desktop level=high route=full`. Raw numbers: `lab/glass/measurements.json`.

## The scene

`src/world/test/index.js`, `createTestWorld({ renderer, config, seed, width, height, pixelRatio })`. One glass cloud (a shell, 7 lobes joined smoothly, 40,500 triangles) with vapour marched inside it, rain falling from its underside with rings on the water and crowns where drops land, the sea with a mirrored draw of the sculpture, the dusk sky, and the bow. The kind is `rainbow` at its `testTime` from the config.

- Triangles 268,634, draw calls 15 at desktop, route `full`. MEASURED (three.js counters, summed over every pass of one frame).
- Not-a-number pixels (drawn magenta by the last pass on purpose): 0 in every run. MEASURED.
- Middle brightness of the desktop frame 66 of 255, darkest half percent 14. The approved rainbow picture: 56 and 11 (STATED in the kit). Inside the tolerance of 25 levels of `look.midToleranceLevels`. MEASURED.

## Step 17: seconds per frame

### The reference frames and the film frame (level caps lifted, vapour at its capture step count of 96)

| Frame | Drawn at | First frame, s | Seconds per frame | Still |
|---|---|---|---|---|
| Desktop 1408x792 at pixel ratio 2 | 2816x1584 | 8.36 | **7.62** | `out/looks/glass/frame-desktop.png` |
| iPad 1194x834 at pixel ratio 2 | 2388x1668 | 5.45 | **4.72** | `out/looks/glass/frame-ipad.png` |
| iPhone 393x852 at pixel ratio 3 | 1179x2556 | 4.98 | **4.31** | `out/looks/glass/frame-iphone.png` |
| Film frame | 3840x2160 | 13.94 | **13.03** | `out/looks/glass/frame-3840x2160.png` |

All MEASURED, route `full`, one glass layer.

The same film frame with the glass left out: 12.70 s. The glass adds +3% to a capture frame. MEASURED, one layer. The kit's rule is that capture drops to 2 layers if glass adds more than 40%: with one layer measured, the rule is not triggered; three layers were not drawn (see What is left).

### The levels of `tiers` (pixel ratio capped by `tiers.budgets`, vapour steps by size and level)

| Size | Level | Pixel ratio in force | Drawn at | Vapour steps | Seconds per frame | Frames per second | Floor in config |
|---|---|---|---|---|---|---|---|
| desktop | high | 2 | 2816x1584 | 48 | **4.54** | 0.2 | 50 |
| desktop | medium | 1.5 | 2112x1188 | 36 | **2.44** | 0.4 | 40 |
| desktop | low | 1 | 1408x792 | 24 | **0.98** | 1.0 | 30 |
| ipad | high | 1.5 | 1791x1251 | 32 | **1.48** | 0.7 | 50 |
| ipad | medium | 1.25 | 1493x1043 | 24 | **1.00** | 1.0 | 40 |
| ipad | low | 1 | 1194x834 | 16 | **0.62** | 1.6 | 30 |
| iphone | high | 2 | 786x1704 | 20 | **0.90** | 1.1 | 50 |
| iphone | medium | 1.5 | 590x1278 | 15 | **0.61** | 1.6 | 40 |
| iphone | low | 1 | 393x852 | 10 | **0.29** | 3.4 | 30 |

All MEASURED, in software. No level at any size comes near its floor on this machine, and none can: this says what a preview and a recorded frame cost here, and nothing about a real graphics card. What a real iPhone, iPad or desktop card does is UNKNOWN.

What the numbers say:

- Cost follows the number of pixels drawn. Desktop high to low is 4.6 times for 4 times the pixels.
- A film frame at 3840x2160 costs 13.0 s here. Every 3,600 frames (one minute of film at 60 frames a second) is then about 13.0 hours on one machine of this kind at one sample a frame, before anything not yet built (true sky, caustic, bloom, far softening, more sculptures). Arithmetic on the measured frame.
- Plan previews in seconds a frame, as the kit says: a desktop preview at level low is about 1 s a frame.

## Step 18: the glass routes

The test sculpture drawn each way at the desktop reference frame (2816x1584, level high). Three rounds. The number in bold is the last round, run alone on the machine: six frames a route, the median of the five after the first. In brackets are the two earlier rounds of three frames each (the colours of the scene changed between rounds; during the second, another command ran on the machine while the no-glass frame was drawn).

| Route | What it costs | Seconds per frame | Against no glass | What it looks like | Verdict | Still |
|---|---|---|---|---|---|---|
| no glass (lab baseline) | The scene with the shell left out; the vapour is still drawn. | **4.38** (4.39, 4.93) | 0 | The bare vapour. | Baseline only. | `out/looks/glass/route-none-desktop.png` |
| `full glass`, two surfaces (METHOD part 1, planned) | One copy of the picture, one back-face pass (normal and depth, half-float), three reads at the rim on desktop, one on iPad and iPhone. | **4.53** (4.47, 4.48) | +3% | Two surfaces. The bow is seen through the lower lobes and is displaced twice, the rim shows a bright line and a dark line, the colour split is on at the rim on desktop. Closest of the four to the approved picture: a wide clear band of glass round the inside. Fault: the vapour inside is drawn smaller than in the other routes, because the inside is read from the picture at the same far landing distance (`GLASS.reachM`, 2.5 m) as the sky; a shell should shift its inside by less than 3% (the kit's `glass-bend` test), and this would not pass it. The glass is also far less bright than the approved one: no strong highlights, no lobes seen through lobes. | CHOSEN for large sculptures. | `out/looks/glass/route-full-desktop.png` |
| single-surface bend with one copy of the picture (METHOD part 1, named fallback) | One copy of the picture a frame, one read. | **4.40** (4.39, 4.62) | +1% | The picture behind is bent once. The bow and the horizon haze show through the lower lobes, shifted. One rim line. The inside reads slightly larger than it is, since the ray never leaves through a back wall. | Kept as the named fallback of METHOD part 1 (fallback 1). It needs no back-face pass. | `out/looks/glass/route-single-desktop.png` |
| `light glass`: sky, sea and its own inside, no picture | No copy of the picture is read. One vapour march inside the glass shader. | **4.35** (4.32, 4.44) | -1% | One dark rim line and a soft warm edge on the sun side. The vapour is marched inside the glass shader, so it sits in the shell correctly, but nothing behind the cloud is bent: the bow stops at the outline and the rain behind it is not seen through it. | Kept as the grade for medium and small things and for the mirrored draw, as the kit plans. Fallback 2 for the large sculpture. | `out/looks/glass/route-light-desktop.png` |
| three.js transmission material | three.js's own transmission pass: the scene is drawn again into its own target with smaller copies. | **5.46** (5.51, 5.54) | +25% | A flat tinted shell: no second rim line, no bend that can be told from the plain cloud, the bow is not seen through it. It also lights the glass with its own two lamps and not with this sky. | Not used. Dearest and plainest. Written down only because the brief asks every route to be measured. | `out/looks/glass/route-three-transmission-desktop.png` |

All seconds MEASURED. The four routes side by side with the approved rainbow picture: `out/looks/glass/routes-beside-approved.png`.

### The choice

**`full glass` for large sculptures, on the one code path that also holds `light glass` and the single-surface bend** (`glassFrag(route, split)` in `src/world/shared/shaders.js`; `GLASS.chosen` in `src/world/test/settings.js`).

Why:

- It is the only route that shows what the approved picture shows: the picture behind seen through the glass and displaced, and two lines at the rim.
- On this scene its cost cannot be told from no glass at all: the difference between `full`, `single`, `light` and no glass is inside what the same frame moves by from run to run. MEASURED. The frame is spent on the sea, the sky and the vapour, not on the shell. So nothing is bought by taking a cheaper route here.
- three.js transmission is the one route that costs something that can be measured (about 1 s more a frame in all three rounds, +25% in the last), and it looks the plainest. The kit already ruled it out from earlier builds (STATED there); this build now has its own number for it. MEASURED.

Fallbacks, in order, both built and kept in the code:

1. The named fallback of METHOD part 1: `light glass` for everything and the single-surface bend (`route=single`) for the large sculpture.
2. `light glass` alone (`route=light`).
3. three.js transmission stays written down here and switchable in the lab (`route=three-transmission`), and is not to be used.
   Since Dec 7, 2026 the route's text is out of `src/world/pipeline.ts` and its name out of `GLASS.routes` (the lead's ruling of 10:13 AM MT: it is no step of this chain, and three's physical material and two lights left the shipped program with it, 2,290 B MEASURED). The commit that last held the text is `52b40837` (tree 34); the measures above and in `measurements.json` were made with it and stand as the record.

Known fault of the chosen route, to cure before the look lock: the inside of a shell must be read near (its own vapour, as `light glass` already does) and only the world behind it far. Until then the vapour reads about a sixth too small in `full` (seen in the side by side; not measured with a rule).

What this choice does not yet prove (so it is a choice for Phase 0, to be measured again):

- One glass layer was drawn, not the three the kit asks for at 3840x2160, and no `solid` body (a platform). A solid body bends far more and fills more of the frame than this shell does. UNKNOWN.
- Glass that fills the frame (a close shot) was not measured. Here the sculpture covers about a tenth of the frame. UNKNOWN.
- A real graphics card, and the real iPhone and iPad. UNKNOWN.

## Checks that were run

`node lab/glass/check.mjs` (desktop, level low). MEASURED:

- The same moment drawn again after three other moments were drawn: every byte of the frame identical (share 1). The world has no stepped state.
- A quarter of a bar later, the share of pixels that changed by more than 6 levels (summed over the three colours): sky at the top 0.30, vapour in the glass 0.30, rain under the cloud 0.14, rings on the water 0.88, near sea 0.78. Five bars later: 0.49, 0.45, 0.21, 0.86, 0.79. Everything in the scene moves. The grain changes each frame too and adds a little to each share.
- No use of `Math.random`, `Date.now` or `performance.now` under `src/world/`. The harness page uses `performance.now` to time a frame and `Date.parse` on the config's `kinds.rainbow.testTime` string to get the world time; neither is in the world.

## After the merge with the scaffold

`origin/main` now holds the scaffold (`src/world/test/index.ts`, its own small stand-in world, listed in `parts/PARTS.json`). This branch holds the heavy scene beside it as `src/world/test/index.js`. After the merge, MEASURED: `npm run typecheck` passes, `npm run test` passes (67 tests in 9 files, and 29 plain Node tests; run again on the last commit of this branch), and the lab harness still draws (its server no longer reads the root `vite.config.ts`).

What the merge does to the app, MEASURED: Vite resolves `../world/test` to `index.js` before `index.ts`, so the built app (`npm run build`, then `npm run still -- --size desktop --frame 600`) now mounts the heavy scene through `createTestWorld`, with no change outside `src/world/`. It drew correctly at desktop and iPhone after one fix here (the last pass now gives its viewport in the renderer's own pixel-ratio units; before the fix the scaffold showed one quarter of the picture). Stills: `out/looks/glass/through-scaffold-desktop.png`, `out/looks/glass/through-scaffold-iphone.png`. TypeScript still reads the types of `index.ts`, and `parts/PARTS.json` still lists `index.ts` as the stand-in `test-world`, so the scaffold's record says 2 stand-ins while the scene on screen is this one. That is for the lead to settle: either drop `index.ts` and list this scene's stand-ins in `parts/PARTS.json`, or rename this entry so the scaffold's own world is mounted again. The scaffold's `npm run determinism`, `npm run budget` and `npm run gate` were not run against the heavy scene. UNKNOWN.

## Stand-ins (each flags itself in `STAND_INS` in `src/world/test/settings.js` and in `info().standIns`)

- sky: analytic dusk gradient with noise streaks, not the air model of METHOD part 4
- sun position: the DATA.md section 5 figure moved by a straight line of world time, not Astronomy Engine
- bow colours: six blended colours (the named fallback), not the baked strip of METHOD part 8
- bow strength: constant with shimmer, not rain met along the ray times sunlight
- wind waves: 8 trains summed in the shader, not the 64-wave spectrum texture
- crowns: one 16-segment band; no thrown beads, no jet
- noise: value and cell noise, not the Perlin-Worley recipe

They are not yet listed in `parts/PARTS.json`: that file is outside this agent's folders.

## Not built

- light thrown on the water (caustic)
- bloom
- far softening (camera.farSoftPx)
- beads that run on the glass, seed bubbles
- mist veil under the cloud
- half-size vapour on iPad and iPhone
- the platforms and the hour ring (not part of the test scene)

## Where the kit and the brief differ, and what was done

- The brief asks for three.js transmission to be drawn and measured as a route; METHOD part 1 says it is not used. It was drawn and measured in the lab only, and is not used.
- The brief's interface is `createTestWorld({ renderer, config, seed, width, height, pixelRatio })`. The world accepts four more optional fields (`layout`, `level`, `glassRoute`, `capture`) so the lab can ask for a size, a level and a route; without them it takes the layout from the width and height, level high and the chosen route.
- METHOD part 2 plans the vapour at half size on iPad and iPhone. Here it is at full size with fewer steps.

## After the port (Dec 5, 2026, 12:45 AM MT, branch `agent/world`)

The heavy scene named above as `src/world/test/heavy.js` and `settings.js` now lives in the world's shared parts: `src/world/pipeline.ts` (the pass order) and the folders `glass/`, `water/`, `sky/`, `light/`, `weather/`, `shared/`. The stand-in list is `src/world/shared/standins.ts`. The file names in the sections above are the old ones. This bench imports `src/world/pipeline.ts`.

MEASURED on this branch, same machine and flags as above, one render at a time:

| | before (lab, `2952891`) | after the port | after the cure |
|---|---|---|---|
| desktop, level low, seconds a frame | 0.98 | same pixels | 0.87 |
| desktop 2816x1584, `capture=1`, seconds a frame | 7.62 | same pixels | 6.41 |

- The port changed no pixel: the desktop frame at level high, 2816x1584, before and after, differ nowhere.
- The sun stands where `src/data/astro` puts it: 7.543 degrees up at azimuth 294.386 at the Showcase moment.
- Full glass reads its own vapour from the inner wall and only the world behind far off. The vapour is no longer drawn into the picture behind, which is why a frame costs less.
- The drawn box of the sculpture on iPad and iPhone agrees with `config.camera.now` (iPad 451.5 to 738.5 by 253.5 to 424.5 against 452 to 739 by 246 to 426; iPhone 99.7 to 292.3 by 381.7 to 496.3 against 100 to 292 by 377 to 497). The config agrees with MOTION 12.2. The sculpture is as small on those two as the approved screens show it; the earlier fault note was wrong. The lobes are about 7 px (iPad) and 5 px (iPhone) short at the top.
- Not measured: `glass-bend` and `glass-thickness` on the cured frame.
