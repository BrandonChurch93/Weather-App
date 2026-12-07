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

One drawer for every body that has no glass of its own, or stands inside another seat's glass: `createVapourBody(renderer, seed, name)` in `src/world/vapour/body.ts`, by import. It marches the cloud's own text (no new shader text) on a plain box hull (12 triangles, one draw a pass) in `behind` and `mirror`.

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
