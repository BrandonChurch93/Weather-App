# The vapour's recipe (the cloud inside the glass)

Seat: the vapour's builder. Branch `agent/vapour-form`. Written Dec 6, 2026, Mountain Time. Each claim is MEASURED,
STATED or UNKNOWN. The long record of every number and the order that set it is the comment above it in
`src/world/vapour/settings.ts`; this file is the short way in.

## What makes the look

One ray march inside the glass's own program, lit only by the scene's `light()`. No lamp of the vapour's own.

| What | Where | What it does |
| --- | --- | --- |
| The march | `marchVapour(ro, rd, steps, jitter)` in `src/world/glass/vapour.ts` | Steps through the body from the glass's inner wall; at each step a density, six steps toward the sun for the shade, the sky's fill, the mounds, the creases; returns colour and what is left of the view behind. |
| The density | `vapourDensityL(pl)`, `vBody`, `vForm`, `vHollow` | A low body bounded by the lobes (`uLobe`, smooth-joined by `uLobeK`), shaped by the mass's own form (`formRings`: heads placed in shares of the mass's half sizes), eaten by finer reads of one 64x64x64 tiling noise (`src/world/vapour/noise.ts`). |
| The still body | `vapourCoarseL(pl)`, `vStill` | The cheap read used for every shade (the sun's six steps, the flash's four): the mass without its fine parts. It does not move in the loop, so the shade does not crawl. |
| The motion | `vSway`, `vTurn`, `vBack` (`rolls`, the eddies) | The mass holds its place and shape; only its inside turns, and it returns to its first frame at the loop's end (`uLoop`, `uVLoopSec`). |
| The light | `light()` of `src/world/light/env.ts`, read in the march | Sun by Henyey-Greenstein phase and the long shade; the sky's fill from zenith, horizon and the sea; mounds shade both; the lit side kept one body (`litEven`), the shade side curls. |
| The kind | `VAPOUR.kinds`, `kindSet(name)` in `settings.ts`; `setKind` in `index.ts` | One row of numbers per kind, read by name into uniforms (`uVKind`, `uVGain`, `uVShade`, `uVFill`, `uVLit`). One program for every kind: the text holds none of a kind's numbers. |
| The flash | the block inside `#ifdef VAPOUR_NEAR` in `vapour.ts`; `setVapourProgram(materials, frame)` in `index.ts` | A kind with `near` over 0 takes that share of `light()`'s nearby lights along the ray: one loop over them (`lightNearWay` of `src/world/light/env.ts`, a seam of Dec 6) gives the light whole, the way to it and how far off it stands, four steps of the still body shade it, and two bells round the light's own place make the white heart and the halo. |
| The model | `src/world/vapour/model.ts` | The same density and light in plain numbers, for the tests. Every shader change is mirrored here; a test that passes because the model does not see a setting is a failing line. |
| The seam | `vapourUniforms(ctx)`, `updateVapourUniforms(u, frame)`, `setVapourProgram(materials, frame)` in `src/world/vapour/index.ts` | All the drawer calls. The drawer spreads the uniforms into its material beside its own. |

## The settings that matter

- `sigmaPerM`, a kind's `dense`: how thick the body is. A kind's `fill`: how much of the glass the body takes. `darkBase`: how much of the fill's light is taken at the foot. `bright`: the whole body's light.
- `sunGain`, `sunFloor`, `skyGain`, `skyShade`, `zenithShare`, `horizonShare`, `seaShare`, `shadeDepth`, `lightFront`: the body's light, VAPOUR's own unless a kind's row sets its own. `rainbow` sets none.
- `formRings`: the heads of the mass (where the body stands tall and where it is hollow). The form of the picture's cloud is here, in shares of the mass's half sizes, so it follows the body's bounds as handed.
- `litEven`, `allEven` (0.7 by the lead's word of 12:25 PM): how far the gaps on the lit side are filled, so the lit side reads as one body.
- `billowM`, `billowBounce`, `billowWisp`, `billowThread`: the mounds, the light put back in their hollows, the smoke at their edges, the threads along the body.
- `nearSteps`, `nearShade`, `nearReachM`, `nearHeart [times, width]`, `nearHalo [times, width]` and a kind's `near`: the flash. Thunderstorm's row: `{ dense: 3, darkBase: 0.8, fill: 1.25, bright: 0.6, near: 1.6 }` with `nearShade 0.35`, `nearHeart [250, 0.06]`, `nearHalo [12, 0.3]`.
- `halfSize`, `uVSteps`, `boundPad`: the cost (iPad and iPhone march at half size and are lifted with care for edges).

## Tried and failed

- Settings-only threads (finer noise turned up): read as marbled paper. Not that way (the lead's ruling).
- Stipple from the grain left visible: a fault (D130). The grain is a fixed pattern of the pixel, averaged with its neighbours.
- A cream head standing lit on slate, a navy gap between two lit heads: both ruled out; `billowBounce` and `litEven` are the mend.
- A flat layer of thin vapour laid over the vessel: ruled out. The thin parts are the same body thinning out.
- A longer long step toward the sun, a higher `sunGain`, a gain on the whole body, a bend of `skyFar` or the body's colour toward teal: each asked and not taken by the lead.
- The flash read on four sides of the place: a dark spot before the source (MEASURED by eye on the close-up, frame 1321). Six sides mend it.
- The flash with no shade: one flat violet sheet over the whole body (MEASURED: the close-up's mean rose 22.7 to 55.9 %).
- The way's length to the light found by a step toward it: fails inside the light's own ball. A step to the side holds there too.
- The flash found by eight reads of `light()` (six sides of the place and two a step to the side): right to the eye and 71 % over the kind's draw (MEASURED, below). One loop over the lights gives the same three.
- How far the lights stand taken as the plain mean of their distances by strength: with more than one light written the white heart is lost, a flat grey disc (MEASURED by eye on the close-up, frame 1321). The mean of one over the distance, turned back, holds it: the nearest light tells most, which is what the eight reads gave.
- The flash's block behind a branch on a uniform: this renderer pays for it whether it is taken or not (MEASURED in `rainbow`, where nothing is read: 4.6 to 17.9 % of the cloud's draw). Behind a define it costs a kind without a bolt nothing.
- `--diag 'kind=thunderstorm'` on a layout still does not select the kind (it draws `rainbow`): use `--route 'now?kind=thunderstorm'`; `--diag 'closeup&ui=0&kind=thunderstorm'` holds for the close-up.

## The cost

MEASURED: the cloud's draw at 2816x1584, software drawing, this machine, alternated pairs, medians of three draws each. The line is 6,200 ms. The machine's load moves these numbers by the hour: compare only inside one run of pairs.

- The kind's numbers as uniforms cost nothing (5,794 against 5,791 ms, medians of three pairs).
- The flash's block costs a kind without a bolt nothing behind its define. Rainbow with the one loop's text in the program and without it, three pairs (5:40 to 5:45 PM MT, Dec 6): 5,761, 5,816 and 5,731 against 5,745, 5,726 and 5,712 ms (medians 0.6 % apart; the pairs differ by 16, 90 and 19 ms), and its stills are the same bytes.
- Thunderstorm at the strike (frame 1321, 5:32 to 5:39 PM MT, Dec 6, two pairs of three): without the block 3,818 and 3,893 ms; with the block reading `light()` eight times 6,637 and 6,574 ms (2,750 ms over, 71 %); with the one loop 4,957 and 5,016 ms (1,131 ms over, 29 %; 1,619 ms under the eight reads). An hour before, on a busier machine, the first two stood at 4,318 and 4,218 against 7,272 and 7,215 ms.
- What is left of the block's price is the shade: `nearSteps` (4) steps of the still body from the place toward the light, at every place of the ray inside the light's reach. The lights themselves are ten short terms.
- The first switch to a kind with a flash compiles its program once: about 5,200 ms (MEASURED on the eight reads, 18,843 against 13,660 ms; not measured again on the one loop), 5 programs linked once and none after.

## How another unit takes it

By import from `src/world/vapour/index.ts`, never by a copy:

1. `vapourUniforms({ seed, widthM, lowM, heightM, kind })` once, for the body's own box in object space (its width, its low point, its height). Spread the result into the material.
2. The material's fragment text includes `VAPOUR_FRAG` (or the glass's own program, which holds it) and gives it: `uLobe[NL]` (the body's lobes, centre and radius, object space; `NL` defined before the text, 8 by default), `uLobeK` (their smooth join), `uInvModel`, `uLoop`, `uVSteps`, and the scene's `light()`.
3. Once a frame: `updateVapourUniforms(u, { kind, loopSeconds, arrival })`, then `setVapourProgram([materials], frame)` with the same frame.
4. A kind is a row in `VAPOUR.kinds`: add one line; the program is not touched.

The form (`formRings`) is in shares of the mass's half sizes, so it stretches with the box handed; a body of another shape
than Now's cloud (a column, an anvil) keeps the cloud's heads unless a form of its own is given. UNKNOWN until one is built.

## A body free of glass (the mist round the crescent, first version, Dec 6)

One drawer for every body that has no glass of its own, or stands inside another seat's glass: `createVapourBody({ renderer, seed }, name)` in `src/world/vapour/body.ts`, by import. It marches the cloud's own text on a plain box hull in `behind` and `mirror`: in a capture straight into the pass (12 triangles, one draw a pass); on a live page at the cloud's own half size (`VAPOUR.halfSize`) into a small target of its own, then the hull once more in the pass, reading it smoothly (24 triangles, two draws a pass; the lay-up is two lines of text, no march and no light).

- Its light is the frame's own: the uniforms the pipeline published for the frame, read through `glassOfFrame(renderer)` (`src/world/glass/dress.ts`), the very objects, never written. No lamp, no tint.
- A body is a row in `VAPOUR.bodies` and a kind's row in `VAPOUR.kinds` by the same name. `masses` are shares of the box the stage hands the object (at most 8, the text's `NL`), so the body follows the box. A row with no masses is handed them by the seat that stands it.
- The march's frame is scaled by the body's width over the cloud's reference width, so a small body is the same cloud made smaller, not the same threads in a smaller box. The mass's box (level, form, rolls) is the masses' own bounds.
- `free` hands the text its own forming (a mass free of its glass falls to nothing well inside its outline): no cut edge at a ball.

SEEN on the mist (close view, frame 240):

- `join` 0.6 and 0.25 cut the body along a ball where three or more masses meet (a hard arc with a bright line): the march's bound is each ball padded by `boundPad` joins and the wall's rounder hollow swells past it. `join` 0.1 shows none.
- `fill` 0.45 shows the rolls as hairlines and ring lines; 0.85 does not. `fill` 1 is a flat slab.
- A finer or coarser `grain` did not cure the hairlines.
- What it does not have yet: the picture's fine rising curls. The body is the cloud's form laid in a small box, so it reads as a soft puff with the form's cleft down its middle, thicker and bluer than the picture's pale wisp.

The cost (MEASURED 7:44 to 7:46 PM MT, Dec 6, software drawing, Desktop 2816x1584 capture at 96 steps, Now of `clear_night`, frame 240, two alternated pairs, medians of three draws): the body's two draws (`behind` and `mirror`) 272 and 270 ms together; the whole frame 5,052 and 5,207 ms with the body against 4,819 and 5,002 ms without its line of registration (233 and 205 ms over, 4.8 and 4.1 %). 12 triangles and one draw call a pass, two passes.

The half-size march (Dec 6, 9:15 PM MT; the lead's line: a free body within 3 % of a frame). MEASURED on the live page (`gate=wait`, the live steps 48, 32, 20, software drawing), Now of `clear_night`, blocks alternated on one page with the body's draws made and left out, four pairs a size:

- Before (the march whole in its pass): Desktop 5.5 % of a frame (267 of 4,879 ms; pairs 5.9 4.8 6.2 4.9), iPad 4.3 % (pairs -5.4 6.0 5.2 11.2, noisy), iPhone 2.3 % (pairs 3.6 -2.5 4.4 3.9, noisy).
- What did not work: half the steps took only 22 % off the body's draw (189 to 147 ms with every draw waited for): the cost is by the pixel, not by the step. A hull at 0.7 of the masses' bounds cut the body: a box edge showed.
- After (half size, and the mist at half the steps, `steps: 0.5` in its row): Desktop 1.8 % (85 of 4,693 ms; pairs 0.2 1.2 4.3 1.4), iPad 2.0 % (53 of 2,632 ms; pairs 1.1 2.2 2.8 1.9), iPhone 0.0 % (pairs -1.1 -0.4 -0.1 1.5). With every draw waited for, Desktop: the body's draws 203 ms before, 45 ms after, of 4,430 ms of draws.
- The look at half size against whole (the close view, frame 240, the route forced on in a capture for one still): the same body; 5,191 pixels differ by more than 1 of 255, the most 24, along the fine threads.

## The storm's burst: the one refit of `near` (Dec 6, 8:26 PM MT)

Numbers only (`VAPOUR.nearShade`, `nearHeart`, `nearHalo` and the thunderstorm kind's `near`). The body over the bolt's heart is thick and the body under it thin, so the shade on the way from the light is what tells down from up: a wider halo (0.25 to 0.45 of the half width) carries the light out, a heavier shade (0.15 to 0.2) holds it from the dense body above, and the kind's share fell (0.27 to 0.2) so the vapour's rise at the strike stays 5 % of the Desktop picture's mean.

- Tried: shade 0.07 lit the body above as much as below (up 153 140 123 104 against the picture's 157 128 89 65). Shade 0.3 with a halo of 0.6 washed the whole left lobe grey and lost the core's white (222).
- What it still lacks beside the picture: the lit smoke is a milky grey-violet, not the picture's clear violet with dark smoke before it; the right of the heart falls off too soon; the core is a round ball, the picture's is torn.


## The mist's light by night (Dec 6, 9:18 PM MT)

READ from the card at the body's own draw (Now of `clear_night`, frame 240, Desktop): the sun's key is nothing (`uSunCol` 0 0 0), so the mist stands in the night sky's own light alone: zenith 0.00067 0.00076 0.0016, horizon 0.0012 0.0014 0.0027, the sea's return 0.00012 0.00014 0.00028, times the kind's `bright` 3. No `near`, no lamp, and the crescent hands it no light.

MEASURED sRGB, Desktop still: the mist over its own footprint (9,814 pixels where it changes the frame by more than 40 of 255) 58 69 100; the frame there without it 7 14 28; the picture at the same pixels 13 27 42 (its sky: the picture's wisp is not at that place). The picture's wisp at its own place (x 1400 to 1560, y 780 to 920) 78 96 113, its brightest part 83 104 122. So the mist is darker than the picture's wisp and bluer (blue over red 1.7 against 1.45), a body in sky light where the picture's is lit pale by the crescent.

Looks kept (eight): 03 is the mist beside the picture on this tree; 08 is the storm's strike (frame 1321, the world's box 650,150 to 2150,1100), the picture left and mine right.

## A small target a pass, and two programs (fault 158, Dec 6, 10:15 PM MT)

- The small target is ONE A PASS, the renderer's own pair, shared by every body of that renderer (each marches and lays up at once). The mirror's picture is the water's share of the frame (`WATER.mirrorScale`) and `behind` is whole, so one target for both was re-sized twice in every live frame. MEASURED on the page's own GL, Now of `clear_night`, Desktop, settled frames: before, every frame freed two textures and two framebuffers and made two of each with their storage; after, none (the mirror's march at 704x396, `behind`'s at 1408x792, the same in every frame). A target is re-sized only when its pass's picture changes its size.
- ONE material for both passes. In the mirror the hull is turned inside out (the unit box is its own image in x) and three.js winds its front the other way, in place of a second material of the other side. So a body's texts are two programs (the march, the lay-up), not four; bodies of the same words share them. MEASURED: the page's count of programs on Desktop fell from 42 to 40; the capture's picture is the same to the pixel (frame 240, Desktop).
- The draws (the page's own counter, Now of `clear_night`, live): Desktop 104, iPad 139, iPhone 139 at every level; the body's are 4 of them (a march and a lay-up a pass). The frame does not fall with the level here.
- In a capture the body marches whole in its pass: its two draws 190 and 198 ms of 5,154 and 5,204 ms a frame (every draw waited for), 3.7 and 3.8 %.
- FOUND beside it, not the vapour's: every live frame links one program of three.js's own basic material (the stand-in drawer makes a material at every draw), and on iPad and iPhone 4 to 8 buffers a frame.

## The door behind the preloader, and the mirror by level (Dec 6, 11:05 PM MT)

- `warm(layout)` on a body and `warmBuffers(renderer, layout)` on the free bodies' drawer: ONE thing a call, in this order: the mirror's small target, the one behind, the march's program begun, the march drawn into one pixel, the lay-up's program begun, the lay-up drawn. Six calls where the card is ready at once. While the card builds a program off the main thread the door answers "more" and makes nothing (`VAPOUR.body.doorWaits` calls at most, then it draws anyway).
- The pair is sized as the pipeline sizes its passes: `max(2, round(the frame's CSS size * the ratio in force))`, the mirror `round` of the water's share of that (`src/world/pipeline.ts`, by the pipeline's own export `passSizePx` since tree `9a2cd40b`: no line of the rule is written in the vapour's files; the door asks it as a capture asks, with the ratio in force). The door is handed no level and no frame; it reads the renderer's own size and ratio, which the page caps to its level.
- A program is the same to three.js only if the material's texts, defines and words are the same and a target is bound: so the door's march is made by the one maker a draw uses (`marchOf`), on the body's own hull, and kept to the body's end (three.js frees a program with its last material).
- The march has two kinds of sampler (3D and 2D). With no value handed they all read unit 0, which is an error to the card, so the door hands each a texel of its own kind, read from the program's own list.
- The drawer's door makes a spare body and hands it to the first object drawn. A second object's body makes its own hull's buffers at its first draw (MEASURED at the door: 5 buffers made in the call that draws the march): not at the door, which is handed no count of objects.
- The mirror by level: `VAPOUR.body.mirror`, a row of numbers. Out at `low` on every layout and at `medium` on iPhone; in at `high` and in a capture. The door still makes the mirror's small target at every level: a level makes nothing.
- FOUND with the level's word in the address (`level=from-high`, Desktop): at each step of level the body built the march's text again (21,903 characters as shipped), because the pipeline of a level is a new one, its frame with it, and the body freed its material before it made the next: three.js frees a program with its last material. MENDED: the material before is freed only after the new one was drawn once. MEASURED after: the body's programs over two steps 2 (were 4); the step's frame links 8 programs, none the body's.
- NOT mended here: a step of level changes the ratio in force, so the body's pair is re-sized once a step, as every target of the pipeline is made again at a step.

## The Storm tower's body: its share of the strike, and why it is not yet a cloud in glass (Dec 7, 1:15 AM MT)

- `near` 0.2 on the kind `storm-tower`, the thunderstorm's own number (the lead's order of 12:20 AM MT). The tree does not hang the body (`TOWER.body.hung` is false, the stage's word), so this changes no pixel of the tree: Storm, Desktop, frame 240, the strike cued, is the same to the pixel on the head and on tree `b537250b`.
- All below is from look-only builds with the stage's word turned (never committed), Desktop capture, frame 240, the strike cued by `setCues([{ name: 'lightning.strike', atBars: 1 }])` (the unit's still cues it; a live Storm page has no strike).
- Hung at the thunderstorm's numbers the tower is dark empty balls with the bolt in them. Three things stand between the body and the picture, in this order of weight:
  1. THE FORM (the vapour's). The body stands only inside the Now cloud's few large round bodies (`formRings`), laid in the mass's box; outside them `formVeil` (0.03) is left. The tower's anvil lies outside them: the model's density in the anvil's masses is 0.001 (mean), in the column 0.08. With `formVeil` at 1 the anvil stands at 0.07 and the column at 0.10, and the body drawn alone is the tower's T, the anvil's five masses and the column as one. `grain` 3, `depthOut` 0, `levelMid` 3 and a thinner wall each change the anvil by nothing while the form stands. `formVeil` is one number for every kind, written into the text.
  2. THE ORDER IN `behind` (the pipeline's and the stage's). The plate the tower stands on is drawn after the body and covers it from the horizon down: the body drawn alone ends in a flat cut at the horizon, and about two thirds of the column is never seen.
  3. THE BALLS' LENS (the glass's). A body in `behind` is behind the glass, not in it. Each ball, solid or shell, shows the picture behind it small and bent, so a pale body reads as a glint in every ball and a glare down the middle, not as smoke that fills the ball. The Now cloud's vapour is marched in the glass's own draw; this one is not.
- Tried on the kind's numbers (look only): `bright` 6 with `darkBase` 0.3 makes the column a pale lump and the strike a white glare; `bright` 30 the same lump. No number of the kind brings the anvil or the smoke.
- The cost, on the look-only hang, live, `level=high`, the showcase's data (the address `storm?data=showcase&level=high`; without `data=showcase` the page never stands in this room): Desktop 5.0 % of the frame with `near` 0.2 and 4.7 % with none (pairs 2.7 to 7.1 %, so the share of `near` is inside the noise); iPhone 3.4 %. Four draws a frame (a march and a lay-up a pass). Over the line of 3 %: the tower's row has no `steps` of its own yet.

## Rainbow's cloud: wide wisps, what went out, and the body's light by three boxes (Dec 7, 6:30 AM MT)

Sheet: `06-rainbow-closeup-1to1-approved-head-light-look.jpg` (the close-up at 1:1: the approved picture, the head, the light's look, the three boxes drawn with their means).

- THE LOOK IN THE TREE (the lead's order of 4:41 AM MT, Dec 7: wide wisps for the fur, the ring and the curl's eye gone; taken 6:07 AM as `0c829d92`). `windSeconds` 2, `windTurns` 0.35, `eatLow` / `eatHigh` 0.2 / 0.65, the round eddies out, `windEyes` empty. The fur of short hairs and the rings round a point are gone; what stands is wide streaks drawn along the body. Still missing against the picture: one large soft curl with a bright core, and the spread of light and dark inside the body.
- WHAT WENT OUT, and what it gave back of the shipped program (MEASURED each alone, `node tools/build.mjs` then `node tools/hostcheck.mjs`, `program.gzip`): four terms that stood at nothing (`threadLift` with `threadLow` / `threadHigh`, `billowWispCarry`, `veilSoft`, `veilEven`) 102 B; the round eddies (`curlM`, `curlTurns`, `curlReach`, `curlStray`) 158 B; the eye's dip (`windEye`, `windEyeR`, the shader's `vWEye` / `vEyeAt` / `eyeS` and the model's `curlEye`; the lead's ruling of 5:37 AM) 78 B. The turn round an eye stays (`windEyes`, `windEyeReach`, `windEyeTurns`) until the curl's look is tried. With no eye named the dip drew nothing: the stills before and after are the same to the pixel.
- A SWITCH GIVES NOTHING BACK. A term set behind a condition in the shader's text (`${V.x > 0 ? ... : ''}`) keeps both sides in the shipped program: the bytes come back only when the text is deleted. MEASURED on the four zero terms: 0 B behind a condition, 102 B deleted.
- THE BODY'S LIGHT BY THREE BOXES (the lead's order of 5:17 AM; in the tree for every kind by the ruling of 6:29 AM, Dec 7, as look R4). The close-up (`diag=closeup&ui=0`, Desktop, frame 240), three boxes on the body in the full frame's pixels: left x 950..1300, middle 1300..1650, right 1650..2000, all y 550..850. Mean R G B:
  - the picture: left 175 142 140, middle 109 93 102, right 40 66 97;
  - the head: left 197 166 152, middle 110 96 113, right 50 59 94 (the sum of the nine differences 93);
  - the look: left 178 147 136, middle 110 94 109, right 47 58 93 (sum 40).
- The look is six numbers and no form number or thread: `deepLight` 0.2 to 0.12 and `foldShade` 1.2 to 1.8 (the left down to a dense cream), `zenithShare` 150 to 170 (the blue those two take away), `shadeLenM` 1.6 to 0.8 with `shadeBow` 3 to 8 (the long shade begins sooner and steeper: the slate right), `skyBow` 0.45 to 0.55 (5 to 8 of blue and green out of the middle; 0.45 was the ruling of look i9). Five of the six are VAPOUR's own and move every kind: only `zenithShare` can be set by a kind's row today. The other 13 kinds on Desktop, the tree beside the look: each a little darker and greyer in its shaded side (the cloud's mean falls 0 to 4 of 255 in each channel), none changed in kind.
- What each number moves, one at a time from the head (left | middle | right, R G B): `deepLight` 0.2 to 0.1: -16 -15 -12 | -14 -11 -8 | -3 -2 -1. `foldShade` 1.2 to 1.8: -8 -8 -6 | -7 -5 -3 | -2 -2 -1. `sunGain` 3.1 to 2.7: -5 -5 -3 | -5 -3 0 | -2 -1 0. `zenithShare` 150 to 200: 0 2 6 | 1 5 10 | 2 4 7. `skyGain` 0.4 to 0.3: 0 -2 -7 | -2 -6 -11 | -3 -5 -8. `skyBow` 0.45 to 0.9: 0 -4 -14 | -4 -11 -24 | -2 -5 -7. a kind's `dense` 1 to 1.3: -1 -1 0 | -13 -9 -5 | -6 -3 -1. `sunFarCut` 0.4 to 0.8: 0 | -10 -7 -5 | -7 -4 -3. `darkBase` 0.25 to 0.5: 0 -2 -5 | -2 -4 -8 | -2 -4 -6. `shadeGlow`, `sunFloor`, `seaShare`: nothing.
- THE LONG SHADE IS NOT A STRAIGHT LINE. At the head's `shadeLenM` 1.6 the lengths under the middle and the right are under about 0.6 of it, so a HIGHER `shadeBow` there means LESS shade: `shadeLenM` 1.3 to 1.5 with `shadeBow` 5 to 6 lifts the middle to 161 to 169 red and the right to 103 to 123. Under 0.8 the shade bites: `shadeLenM` 0.8 / 0.77 / 0.7 / 0.65 at `shadeBow` 8 gives the middle's red 115 / 103 / 88 / 73 and the right's 49 / 43 / 37 / 36. Fully shaded the right stands at 35 52 91.
- NOT REACHED BY THE LIGHT: the right's red stays about 0.43 of the middle's at every length and bow tried (the picture's is 0.37), so the last 7 of red on the right costs the middle; no number lifts the right's green without lifting its red more (the picture's right is teal, the bend the lead has not allowed); the spread of luma inside each box (picture 43.8 / 44.6 / 26.1, the head 30.9 / 28.9 / 23.2, the look 30.8 / 34.8 / 24.5) is the form's and the curl's, not the light's. Fine threads would raise it and read as marbled paper: not that way.
- THE LEVEL TOP under the dome is by the order of 5:14 AM, Dec 6 (`formThinUp` 0.22, the upper body at height 0.36, radius 0.25). `formThinUp` 0.6, with or without `formReachUp` 0.3, changes little. The upper body at 0.5 with radius 0.30 (`formRings` row 2) fills the dome, as a slanted peak, and moves none of the nine numbers.
- THE LEFT LOBE'S CUT EDGE: the body fills the left lobe to its wall and ends in a line at the cusp between the lobe and the dome, with a fan of ruled lines beside it. `wallSoftM` 0.02 to 0.05 softens it a little; `formHead` 0.35, `formJoin` 0.03, `wallJoin` 8 change nothing the eye can name. The ring drawn in (`formRings` row 1: centre -0.21 to -0.17, half widths 0.49 / 0.35 to 0.43 / 0.33, radii 0.37 / 0.30 to 0.34 / 0.28) takes the fan away and leaves clear glass with loose wisps in the lobe (the left box's spread 30.9 to 39.4), lightens the middle and right (123 105 119, 63 66 98) so the light must be set again after it, and leaves a hard wedge at the cusp itself, which may be the glass's own edge (not proven).

## The comb of fine arcs is the march's own steps, and what it costs to take it out (Dec 7, 7:45 AM MT)

- THE FAULT (the lead's eye, 6:45 AM): a comb of fine nested arcs round a whorl in the body's middle, on rainbow's iPad and iPhone Now and as heavy rain's wound bands; R4 made it a quarter more marked.
- THE MEASURE (`/tmp/rb/ribs.py` in the builder's sandbox: iPad Now, capture, frame 240; seven parallel lines across the ribs from 1203,612 to 1262,682, luma blurred 1 px, each line's own 13-px mean taken away; the rms of what is left, of 255, and "repeat", the autocorrelation's peak at 5 to 14 px: 1 a perfect comb, 0 none). The picture 3.37, -0.01. The head before R4 4.57, 0.22. The head (R4) 5.68, 0.21.
- NOT THE CAUSE, each tried alone on the head: `creaseDepth` 0 (5.49, 0.22); `windTurns` 0 (5.72, 0.21); `windSeconds` 0.5 (6.24, 0.23); `windForm` 0 (5.69, 0.21); all eight `rolls` still (6.52, 0.31: the ribs stand in the same place with no flow at all); the rolls at half speed (6.26, 0.26); `gapDepth` 0 (6.42, 0.22); `carryFlat` 0 with `fineFlat` 0 (6.20, 0.28); `eddyLargeM` 0 (5.04, 0.23); capture's steps 192 in place of 96 (5.71, 0.23: the long step is in metres, so more steps do not move it); `thinRamp` 0.1 with `thickRamp` 0.35 (5.53, 0.21) and 0.02 with 0.1 (5.41, 0.27); the long step rounded to whole steps (5.79, 0.20).
- THE CAUSE, two things in the march, both in the open since the first step's offset went to 0 (`jitterShare` 0, the ruling of 8:33 AM, Dec 6, for the dots):
  - the LONG STEP of the thin part (`longStepM` 10.5 mm, `len = max(ds, mix(ds, longStepM, vLong))`): where the body is thin a step is up to three of capture's steps long, and the places where it shortens follow the body's own contours, so the terraces read as wound threads round the whorl. They are steps, not threads. With `longStepM` 0: 3.32, 0.10, and a FINE comb is left;
  - the steps are COUNTED FROM THE RAY'S START, which is the glass's inner face (`s0 = ds * max(ceil(tIn / ds - jitter), 0.0)`), so each step's surface is a copy of the glass's face and the fine comb runs beside the lobe's seam.
- SHOWN FROM THE OTHER SIDE: `jitterShare` 1 takes the comb out (3.66, 0.07) and brings back the stipple that was ruled out.
- THE MEND AS A LOOK, NOT IN THE TREE: no long step, and the steps counted from the mass's middle plane (`tP = (uVMassC.z - ol.z) / dl.z`, `s0 = tP + ds * ceil((max(tIn, 0.0) - tP) / ds - jitter)`): 3.62, 0.01, the picture's numbers within the measure, with no offset and no stipple. By eye a few faint wide contour lines stay in the lower middle and three hairlines under the seam, and the body is softer (the threads that go were steps).
- ITS COST, why it is not in the tree (capture, Desktop 2816 x 1584, frame 599, the big cloud's own draw by the lab's pass times, one pass each): the tree 5,436 ms; the mend 10,711 ms (1.97 times); the long step kept outside the hollow only 10,211 ms (1.88); the long step kept only where the density is exactly 0, in whole steps, 9,198 ms (1.69; its number is good, 3.75 and -0.02, and its look is worse: hard-edged blocks by the seam). So the long step's saving is nearly all in thin vapour, and the comb is the price of that saving. The lead's line for a head (7:42 AM): not over 1.10 times the tree's body draw in capture. Not gated.
- FEWER STEPS IN ITS PLACE, also not taken: no long step, from the middle plane, capture's steps 64: 7,519 ms (1.38), 3.78 and -0.06. Steps 48: 6,017 ms (1.107, on the line), 4.11 and -0.06; four or five long soft contour lines stand in the thin middle and a stepped edge like stairs appears in the thick lit body under the left seam.
- LIVE: not measured. The live march is the half-size one on every layout, where the long step already ends at the first trace of body (`thinRampHalf` 0.03), so by the text the mend's cost falls on capture.
- FOR THE DAY THE RENDER HOST IS NAMED: the mend above is the recipe; the law's instrument (the median of 8 pairs, the first left out) is still owed for it, live Desktop and capture.
- THE DOME, three more looks, none taken (the lead's eye and the builder's agree): the dome's ring at radius 0.16 with 2 heads, at 0.12 with 3 heads, and `formThinUp` 0.5 alone. Each reads as a slanted ramp into the top dome where the picture has a round lit head filling the glass's left.
