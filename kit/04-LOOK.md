# 04 · The look

Project: Weather App.

This file says, in words a builder can test, what makes the approved pictures look the way they do, so that a frame of the app can be judged beside its picture. Every choice in this file that is not a quote is a Planner's ruling, Dec 4, 2026, and every number it sets is a config key and a starting number until the look lock. MEASURED in this file means measured on the approved pictures on Dec 4, 2026, in 8-bit values of the file as stored, by the method the line gives. A starting number is settled on the look sample (the unit `rainbow`, Phase 3).

## 1. The bar

Brandon, Dec 3, 2026: "weather app but not just like any I mean like the best weather app ever made unbelievable 3-D photo realistic fidelity... think of it like a glass cloud... Take everything to the absolutely extreme like this is an application of the future".

Brandon, Dec 3, 2026 (setup form): "I'm not super worried about being fast and speed. I'm more so worried about quality... the final deliverable is the video itself... People should think wow, you can make this on perplexity... everything has to be super high-end premium."

Brandon, Dec 3, 2026, 8:13 PM MT: "I'm in picturing something super premium with glass so I'd like to see a few differ views of that think like 3-D icons with super realistic beautiful weather happening like rain or rainbow or whatever else Apple weather, but 20 years from now".

Brandon, Dec 4, 2026, 4:23 PM MT: "I'm gonna give them upfront 36 hours to continually work on all the 3-D objects to continually make them better and better. They should not stop working unless they hit a nine or higher on the quality rating."

Brandon, Dec 4, 2026, 4:23 PM MT: "essentially every 3-D object needs to be animated. That means lightning happening in a cloud or rain coming down and hitting the water and water droplet ripples are on the water and so on everything needs to be animated."

- The approved images (`kit/06-ASSETS.md`) are the bar made concrete. When words and an approved image disagree, the approved image wins except on settled differences.
- See `kit/shared/HOUSE-RULES.md`, Seeing the work (rules 3 to 3c): aim is 9, minimum is 7 [HOUSE-RULES.md, 3]; a 7 matches at least the weakest picture from work Brandon has called done, with no open severe fault, and a 9 beats all of it [HOUSE-RULES.md, 3a; kit/shared/quality-bar.md, rule 36]; Brandon's eye beats critic scores [HOUSE-RULES.md, 3c].
- For this project: the aim is `quality.aim`, the minimum is `quality.minimum`, and `quality.hours` hours go to the 3D objects (his words above). How a unit is scored while the calibration sets are missing is in `kit/07-QUALITY-BAR.md`.
- Never: a flat or drawn icon in place of a sculpture; plastic, acrylic or a soap bubble in place of thick glass; glass as a grey or white dome; a cartoon or painted cloud; weather as a sheet laid over the picture; a photograph or a flat gradient for the sky; an empty void with no sea, no horizon or no sky; a web 3D demo look (one object turning on a plain ground); a decorative lens flare; a still object (law M1 of `kit/spec/MOTION.md`).
- Nothing a visitor can see names Perplexity or says an AI built it. Brandon, Dec 2, 2026, 1:23 PM MT: "everything should point of our sale and nothing to perplexity" ("sale" is read as Vercel, where his other projects are hosted; the reading is Partner's and his portfolio record's, not his wording). Brandon, Nov 23, 2026: "Going forward on all these projects they should never say an AI agent built it". This holds for the app and every published file; the film's `prompt` part is ruled in `kit/spec/FILM.md`. Published copies of pictures carry no maker's record (`kit/03-METHOD.md`, The live picture, test `host-clean`).
- Hook: the first `film.hookSeconds` seconds hold a phone viewer with sound off. (films only)

## 2. What sells the subject

Four things carry the pictures, in this order. Each is given as what is seen, how to test it, and what the failed version looks like. The failed versions are the named weather faults, and each is a check in `kit/07-QUALITY-BAR.md`. Seen by eye at full size on `desktop-01`, `ipad-01`, `iphone-01` and the showcases `rainbow`, `thunderstorm`, `sunny`, `heavy_rain`, `snow`, `clear_night` and `fog`.

- First, glass that reads as thick cast glass. Seen: every lobe of the cloud has a wall, so its rim shows a bright line and a dark line side by side, and the seams between lobes are the brightest and darkest places on the sculpture. The sky and the horizon behind are seen through the clear parts, bent and a little deeper in colour. Small seeds and bubbles sit in the wall and beads of water sit on it. The low sun puts a warm edge on the side it strikes and a shaped highlight, never a round white dot. Light thrown through the glass lies on the water under it. Tests: `glass-bend`, `glass-thickness`, `glass-through`, `glass-not-white` and `caustic` (`kit/03-METHOD.md`, part 1, Glass). Failed: a grey or white dome; glass with no bend or no thickness; an even outline of one brightness all the way round; a clean computer surface with no seed, bead or smear.
- Second, weather that falls and lands. Seen: rain leaves the underside as hanging beads, then falls as streaks of unequal length and brightness, some sharp and some soft, with round drops among them; it is lit from the sun's side. Where it meets the sea there are crowns, thrown drops and rings that spread and cross (`desktop-01`, `heavy_rain`). Snow is separate crystals of different sizes at different depths, the far ones soft (`snow`). Method and tests: `kit/03-METHOD.md`, part 5, Falling weather. The rings and crowns: `kit/spec/MOTION.md`, 2.2 The water. Failed: uniform parallel streaks at one depth; a uniform overlay; no rings or crowns where rain meets water; sine-wave ripples; flicker from reseeding samples each frame.
- Third, an inner volume of vapour. Seen: the cloud inside the glass has curls, threads and gaps, lit warm on the sun's side and falling to deep blue on the far side, never one grey. In `thunderstorm` it is lit violet from inside and the glass rim takes that light. In `fog` the bank crosses in front of the glass and the rim is still read by its dark line. Method and test: `kit/03-METHOD.md`, part 2, The cloud inside the glass. Failed: a flat grey fill; a texture stuck on the wall; fog that only thins in place.
- Fourth, a sea that carries the image of the sculpture, under a sky with a real sun or moon in the right place. Seen: dark water with small ripples to a level, soft horizon; the plates, the bow's foot and the sun's glow lie in it as broken images; the sky runs from a deep zenith to a band of colour at the horizon, with real cloud streaks, and at night with stars. Tests: `kit/03-METHOD.md`, part 3, Water, and part 4, Sky and light (`sun-place`, `one-light`, `dusk-order`). Failed: a mirror with no ripple; water that shows nothing of the sculpture; a sun or moon placed for the composition; a rainbow on the wrong side of the sky; a sky of one flat colour.
- Also: ice is clear and wet, with frost that grows as fern shapes on the glass (`snow`, `ice`). Failed: ice as opaque white plastic.
- Also: the small family (icons on plates, hour sculptures, glyphs) is the same glass at a lower grade, with the same rim lines and the same light. A small sculpture that looks like another material is a fault of the large one's standard.
- Study references: the working pictures in `references/drafts/` show earlier rounds and are never a target; `references/drafts/README.md` says what each one is. `references/contact-sheet.jpg` is an overview only: judge against the files themselves.

## 3. The light

- Mood and rig: one light, the real sun or moon of the place and the hour, through real air (`kit/03-METHOD.md`, part 4, Sky and light). There is no key lamp, fill lamp or rim lamp. The key is the sun or the moon where it truly stands; its colour is what the air leaves of it, so a low sun is warm and a high one is white. The fill is the sky and the light the sea throws up, both from the one `light()`. The rim on the glass is the sun's or moon's own disc mirrored in the glass's edge. At the moment (`showcase.moment`) that gives the look of the three Now pictures: a low warm light from screen left, a deep blue fill from above, a rose band on the horizon. Where the camera faces is in `kit/spec/MOTION.md`, 12.4 Heading. Shadow depth, MEASURED on `showcase-rainbow` as the share of the picture's pixels by brightness: the darkest half percent is at 11 of 255 and the middle value is 56, so the dark side of the vapour and the far sea are deep blue and never black.
- Practical or internal lights: only the light the weather itself makes. Lightning, inside the cloud, which lights the vapour from within, the glass rim and the water (`kit/03-METHOD.md`, part 6, Lightning). The fire in the glass sun, which glows on the water and on nearby glass. The northern lights, as a soft green sky light. The point of light labelled NOW on the hour ring. Each is entered in `light()` so that everything else receives it (`kit/03-METHOD.md`, part 8, Light phenomena). Test: `one-light`.
- Shadows stay deep without crushing; main shapes read clearly on a phone.

## 4. The lens and camera (films and 3D)

- Lens and focus: `kit/spec/MOTION.md`, The camera (section 12) owns every camera figure, and this file gives none. What the look needs from it: the camera is always level and never tilts (12.1; test `level-horizon`, 12.15); one focal length per layout on every level screen (`camera.focalPx.<layout>`); the hero's box and the horizon's row are the picture's (12.2, 12.6; test `framing`). Depth of field, seen by eye: on the showcases the sculpture is sharp from front to back and the far sea, the horizon and the farthest drops and flakes are soft (`heavy_rain`, `snow`); on the three Now pictures the sculpture, the ring and the plates are all sharp and only the far sea is a little soft. So the focus target is the front of the hero's glass, the softness grows with distance behind it, and nothing in front of the hero is soft; it is the same in the live app and in `capture`. The line and its one number are in `kit/spec/MOTION.md`, 12.1: `camera.farSoftPx.<layout>`, the width of the softening at the horizon in CSS px on the reference frame. Its starting numbers are the planner's and are not measured (Planner's ruling, Dec 4, 2026); the look sample sets them beside `showcase-rainbow` and `desktop-01`.
- Movement feel: slow and heavy, as a camera on a crane over water. Moves between screens, kinds, places and sizes are in `kit/spec/MOTION.md`, section 9; turning the view is 12.9; breathing and answering the pointer is 12.10. Near things pass far things in every move. Forbidden: tilt, roll, shake, a zoom that changes the focal length inside a layout, a mirrored sculpture, a hard cut inside the app (law M11), any camera move under reduced motion (law M10; test `comfort`).
- Motion blur: shutter `film.shutterDegrees` across frame samples. (films only)
- For this project: `film.shutterDegrees` at `film.fps` is the whole of one frame. It is drawn as a formula, not gathered from samples: each drop, stone and flake is the path it covers in that time, and a stroke's brightness is its mean over that time (`kit/03-METHOD.md`, Determinism and simulation caching). The live app draws the same streak.

## 5. Exposure, tone and colour

- Work in linear light with `look.toneCurve` and a single grade across the project, locked on the look sample unit.
- For this project: the starting curve is AgX, as three.js ships it, with one grade after it (contrast and colour strength) set beside `showcase-rainbow` and written to the log as "Look lock". Reason: the brightest things here are strongly coloured (the fire in the glass sun, violet lightning, a rose horizon), and that curve takes a bright colour toward white without turning its hue. Fallback: the ACES curve of three.js, if the look sample reads flat after the grade. Exposure is a fixed curve of the sun's height (`kit/03-METHOD.md`, part 4, Sky and light). It is never read back from the frame, so a frame drawn alone is the same frame.
- Blacks are never crushed and whites never clip except `the discs of the real sun and moon and their glints in the glass and on the water; the core of a lightning bolt; the fire in the glass sun; the point of light labelled NOW`.
- MEASURED on the 25 showcases (pixels counted in each file): pixels with all three channels at 250 or more are under 0.1% of the picture in 23 of them, 0.23% in `cold` and 1.33% in `hot`. Pixels with all three channels at 8 or less are 0.10% or less in 23 of them, 0.72% in `partly_cloudy_night` and 2.13% in `stars`. So the test, on every unit still: clipped white is at most `look.whiteClipMaxShare` of the frame and near black at most `look.blackMaxShare`. Starting numbers, set just over the largest measured.
- MEASURED, how bright each kind sits (the middle value of brightness, 0 to 255): the five darkest (`stars`, `partly_cloudy_night`, `full_moon`, `clear_night`, `thunderstorm`) 13 to 26; seven in the middle (`tornado`, `rainbow`, `heavy_rain`, `snow`, `northern_lights`, `smoke`, `ice`) 44 to 78; twelve brighter kinds 84 to 150; `fog` 186, the brightest. A unit still whose middle value is more than `look.midToleranceLevels` away from its picture's is a fault of exposure or grade before it is a fault of anything else. A starting number.
- Colour, seen by eye: the sky and the sea are rich and clean (deep blue, rose, amber), the glass takes its colour from them and has almost none of its own, and the vapour is near white lit by the sky. `fog` has almost no colour at all (MEASURED: mean colour strength 0.05 against 0.56 for `rainbow`, as the gap between the largest and smallest channel over the largest). The grade never tints the whole frame one colour.
- Type over the world: the limits, the means and the test are in `kit/spec/SCREENS.md`, section 8 (Legibility over any sky), and this file adds no limit. MEASURED on the three Now pictures, the ground in the zone of the place name and the numeral (relative luminance, type included): the middle value is 0.013 to 0.019 and the 85th percentile 0.030 to 0.047, against that section's limit of 0.183 under white type. So the pictures keep the type zones about four times darker than the limit asks. On `desktop-01` the sky runs from 0.004 at the top edge to 0.024 at 200 CSS px down: the dark top is the sky's own fall toward the zenith, not a shade laid over it. Build it that way first.
- Glass panels: `kit/spec/SCREENS.md`, section 8, and `kit/03-METHOD.md`, part 15, The interface over the picture. MEASURED on `desktop-01`: the search field's fill is about rgb(41, 48, 73), relative luminance 0.032 over a ground of 0.004; the tab pill's fill is about rgb(50, 60, 87); the selected tab is about rgb(130, 136, 154); the field's top edge is one bright line about 1 CSS px thick, relative luminance about 0.5. So a panel is the scene behind it, blurred and lifted to a blue grey, with a lit upper rim and a soft shadow, and never a flat dark box.
- Avoid flat dark bands and fine noise that break into blocks under social-media compression.

## 6. Glow (films and 3D)

- Bloom only on truly bright sources (`the real sun and moon, their glints in the glass and their glitter on the water, the lightning bolt and its glow in the cloud, the fire in the glass sun, the northern lights, the point of light labelled NOW`). Never veil the subject or add decorative flares.
- MEASURED, how small the clipped cores are in the pictures (pixels at brightness 248 or more; the radius of a circle of the same area, as a share of the picture's width). The largest single patch: 0.67% in `sunny`, 0.47% in `full_moon`, 0.39% in `thunderstorm`. All such pixels in the picture together: 2.7%, 1.0% and 1.1%. So a source clips only at its heart, and the glow round it is colour, not white. Seen by eye: the glints on the tips of the glass sun's rays carry a short four-point sparkle no longer than a ray is wide; nothing in any picture has a streak, a ring or a chain of ghosts.
- Starting numbers: only light brighter than `look.bloom.threshold` (in units of display white, before the tone curve) blooms; it is added at `look.bloom.strength`; its widest spread is `look.bloom.radiusShare` of the frame's width. Test `no-veil`: with bloom switched off and on, the middle brightness of the hero's glass changes by no more than `look.bloom.maxVeil`, unless a light is inside that glass.

## 7. Grain and banding (films and 3D)

- Add fine, even grain after the tone curve and dither before final output so dark gradients never band. Never copy compression artefacts from reference images.
- MEASURED on the 25 showcases (the flattest 64 px patch in the upper 45% of each; its spread after its own blur of 2 px is taken away, in 8-bit steps): 0.09 to 1.06, middle 0.44. Nineteen of the files are JPG, so part of that is compression. The pictures are nearly free of grain, so grain here is a guard against banding and not a look. Starting numbers: grain of `look.grain.sd` 8-bit steps, even over the frame, drawn from the seed and the frame number (never a clock); dither of `look.dither.steps` 8-bit step before output. Planner's ruling, Dec 4, 2026: in the portfolio loop the grain is drawn from the frame number counted round the loop (the remainder after dividing by the loop's frame count), so the frame after the last has the grain of frame 0. Every test that compares two different frame numbers (the M1 and M5 tests of `kit/spec/MOTION.md`, 11.1; `loop-closes` and each part's own loop test in `kit/03-METHOD.md`, such as `rain-loop` and `aurora-loop`; the first and last frame of a unit clip) is run on the view `raw` of section 9, which has no grain. Where such a test gives its threshold as a share of full scale, the `raw` frame is first put through the tone curve and the grade, with glow and grain left off. `portfolio-loop` alone is run on the finished frames, grain included. Reason: grain that is new on each frame makes two frames differ that the tests call the same, and lets a still object pass the test for motion. Fallback: none needed. Test `no-banding`: across the sky of every night and dusk still, no run of equal value is longer than `look.bandMaxRunPx` px at delivery size.

## 8. Samples (computed frames)

- Each computed frame averages its tier's samples in `tiers`, jittered across pixel, lens, and shutter. Never lower `tiers.final` for speed; fix the technique instead.
- For this project: a computed frame is a frame of `capture` (the film, the loop, every unit still and clip). The number is `tiers.final.samples`, set in `kit/05-ARCHITECTURE.md`, Determinism, with its reason: the shutter is a formula (section 4) and soft focus is drawn from depth, the same live and in `capture`, so neither is gathered from samples. If that number is ever raised, the jitter is across the pixel only and its pattern is the same on every frame; a pattern drawn anew each frame is the named fault of flicker.

## 9. Diagnostic views

Each view is chosen by `diag=<name>` in the address. The query is listed in `kit/spec/SCREENS.md`, section 3, Addresses, and is ignored unless the mode is `capture`. It is not one of the review menu's settings (`kit/spec/SCREENS.md`, 10. The review menu). A view is never in a film frame, a unit still or a unit clip (`kit/03-METHOD.md`, The interface).

| View | Shows |
| --- | --- |
| `standins` | Every stand-in part in a flat warning colour |
| `ids` | Flat colour per part or layer |
| `albedo` | Base colour before lighting |
| `normals` | Surface normals |
| `depth` | Distance from camera |
| `layer-sky`, `layer-water`, `layer-glass`, `layer-weather` | That layer drawn alone (`kit/03-METHOD.md`, Determinism and simulation caching) |
| `behind` | The picture the glass reads, before the glass is drawn |
| `thickness` | The length of each view ray's path inside the glass, as brightness |
| `light` | The one `light()` swapped for a flat magenta test light; anything not magenta has a lamp of its own |
| `caustic` | The light thrown on the water, alone |
| `mirror` | The mirrored draw the water reads, alone |
| `exposure` | Clipped white in red and near black in blue over a grey copy of the frame |
| `ground` | Each text block's box with the 95th percentile of the ground's luminance and its limit |
| `motion` | The change between this frame and the one before, per object (law M1) |
| `raw` | The frame before the tone curve, the grade, glow and grain |

## 10. The ladder

After 2 rounds in a row with no gain on a scene (no higher score and no fewer open severe faults), stop tuning and change how it is made [quality-bar.md, rule 16]. After 2 more rounds with no gain following that change, the scene is `parked`: flag it on line 1 of the next status beside the approved picture and move to the next lowest scene. It gets no question of its own (`kit/07-QUALITY-BAR.md`, The plateau rule; `kit/00-README.md` names this departure from [quality-bar.md, rule 17]). Log every rung.

1. Fix camera/framing fit, light rig, or grade against the approved image.
2. Change the technique for the failing part (`kit/03-METHOD.md`).
3. Restage within the approved composition so the weakness is not where the eye lands.
4. Enter the fallback chain (`kit/03-METHOD.md`, The fallback chain).

When a device is slow. Each size has its own designed scene, and a level inside it changes numbers only, never which shader is used (`kit/03-METHOD.md`, part 16, Devices and budgets; `tiers.probeFrames`, `tiers.floorFps`, `perf`). The table of what each size's scene holds is there and is not copied here. What a level gives up, first to last (a starting order, settled on the look sample):

- The size of the drawing.
- The steps of the air round the sculpture, then of the sky's own cloud.
- The size of the mirrored draw, then of the light thrown on the water.
- The count of drops, flakes and sparks, the farthest first.
- The steps of the cloud inside the hero's glass, last of all.

Never given up, at any level or size: the bend and the wall of the hero's glass; the vapour inside it; rings and crowns where weather lands; the hero's image in the water; the sun and the moon in their true places; the contrast of the type; dither; motion (law M1); any word or number. If a floor cannot be held without one of these, the part takes its named fallback in `kit/03-METHOD.md`, The fallback chain, and the status says so.

Symptoms, and where to look first. A name in backticks that is not a file is a view of section 9, opened by `diag=<name>` on an address that carries `mode=capture`:

- The glass reads as a bubble or as plastic: `thickness`. The wall is too thin or the rim has one line where the picture has two.
- The glass reads grey or white: unguarded maths first (`kit/03-METHOD.md`, part 1, Glass, and part 16, Devices and budgets), then `behind`.
- The sculpture looks pasted on: `mirror` and `caustic`. It has no image and throws no light on the water, or it is lit from a side the sky is not.
- Rain reads as a screen effect: `layer-weather`. One depth, one length, one brightness, or nothing where it lands.
- The frame is milky: `raw`, then glow. Bloom is veiling the hero or the air's steps are too few.
- The sky has steps: `exposure` and section 7. Dither is off or comes before the tone curve.
- Type is hard to read: `ground`. A bright thing stands in a type zone; move it by composition before any shade.
