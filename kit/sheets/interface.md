# Unit sheet: `interface`

How to read this sheet. It copies what the kit files say about this one unit and adds nothing. Every row ends with its source: the file and the heading. Where this sheet and a kit file differ, the kit file is the plan (`AGENTS.md`, Memory, Unit sheets). Labels MEASURED, STATED, UNKNOWN, "starting number" and "(start)" are the kit's own and are copied with the figure (`kit/spec/SCREENS.md`, 1. How to use this file; `kit/spec/MOTION.md`, 1.3 How to read the tables and blocks). All positions and sizes are CSS px of the reference frame of that size, from the top left of the frame; "px" always means CSS px (`kit/spec/SCREENS.md`, 1. How to use this file). Rulings R01 to R51 are those of `kit/spec/SCREENS.md`. Where the kit is silent or two places differ, the point is in section 11 and is not settled here.

## 1. What the unit is

| Item | Value | Source |
|---|---|---|
| Unit id | `interface` | `kit/02-SUBJECT.md`, The units |
| Built in | Phase 4 | `kit/02-SUBJECT.md`, The units |
| Covers | Glass panels, type, the tab pill, the Back pill, the search field, the time bar, hover, pressed and focus, the moves between screens and sizes, the review menu, the installed app | `kit/02-SUBJECT.md`, The units |
| Group, folder, owner | group `family`; folder `src/scenes/interface/`; `owner` null | `config/showcase.json`, units (id `interface`) |
| Lane | Lane 3, the families (3 units): `interface`, then `icons` (39), then `glyphs` (22) | `kit/08-BUILD-ORDER.md`, Phase 4 · The remaining units (build team) |
| Parts in the register | Glass panels, type, the tab pill, the time bar, the review menu, the layouts and the slide between them; method sections 15, 1 | `kit/03-METHOD.md`, The parts register and fallback chain |
| Not parts of this unit | The hour ring and the row of platforms are parts of `rainbow`, the look sample, and not of `interface` (Planner's ruling, Dec 4, 2026) | `kit/03-METHOD.md`, The parts register and fallback chain |
| What it is, in the subject | White type, glass panels, the tab pill, the Back pill, the search field, the time bar. Moves: hover and pressed from the app's own state; the focus ring; moves between screens and sizes | `kit/02-SUBJECT.md`, Core parts and behaviour (row The interface) |
| Approved keys | All 48 screens for panels and type | `kit/02-SUBJECT.md`, The units |
| Still 1 | Desktop Now with a hover (frame null) | `config/showcase.json`, units (id `interface`) |
| Still 2 | iPad with keyboard focus on the ring (frame null) | `config/showcase.json`, units (id `interface`) |
| Still 3 | iPhone with the tab pill pressed (frame null) | `config/showcase.json`, units (id `interface`) |
| Still 4 | A close-up of type over the brightest sky (fog at noon) (frame null) | `config/showcase.json`, units (id `interface`) |
| Clip | A tab change and a size change | `kit/02-SUBJECT.md`, The units; `config/showcase.json`, units (id `interface`) |
| Clip rules | Drawn at the live bar, in Showcase mode, world time held outside the move its row names. A clip whose row names a move is one loop and that move, the move at the length `kit/spec/MOTION.md` gives it; where the row names no loop (`map`, `interface`) the loop comes after the move. One loop is `quality.clipSeconds` seconds (8). Only the loop part is held to the test that its first and last frames match | `kit/02-SUBJECT.md`, The units; `config/showcase.json`, quality |
| Clip parts and their lengths | A tab change: "2 beats for tabs, sheets and lists". A size change, live: "a 2-beat re-flow when a size boundary of `kit/spec/SCREENS.md` is crossed". Live, 1 beat = 1 s (`motion.liveBeatSeconds`). Then one loop, 8 s | `kit/spec/MOTION.md`, 9.3 The moves; 1.3 How to read the tables and blocks |
| Clip total in seconds | Not given as one figure by the kit. By the lengths in the row above: 2 beats + 2 beats + 8 s = 12 s at the live bar. See section 11, O1 | `kit/02-SUBJECT.md`, The units |
| How a still is drawn | In `capture`, in Showcase mode, on the reference frame of its size (`sizes`), at the moment (`showcase.moment`) or at the kind's test hour (`kinds.<kind>.testTime`), with world time held and motion time at a fixed frame number written in `units`. The four frame numbers are null at planning; the build writes them at the Phase 2 gate | `kit/07-QUALITY-BAR.md`, Judged stills and frames |
| No Showcase word, no menu | In `capture` frames the date line carries no "Showcase"; the review menu, the frames-a-second readout, the probe, the diagnostic views and a browser's own scroll bars, focus rings or selection are never in a unit still or a unit clip | `kit/spec/SCREENS.md`, 12. What the pictures get wrong or leave out (row 22); `kit/03-METHOD.md`, The interface (games, interactive 3D, apps and sites) |
| Quality hours | The hours go to the 3D objects of the units. Faults of type, layout and data are build work, fixed by the build team outside the clock | `kit/07-QUALITY-BAR.md`, The pass bar; `kit/02-SUBJECT.md`, The units |

## 2. Approved pictures and what each is the target for

Never edit or delete anything under `references/approved/` (`kit/agents/RULES.md`, Where you work).

| Keys | Files | Target for | Source |
|---|---|---|---|
| `desktop-01` to `desktop-16` | `references/approved/screens/desktop/`, 16 files, for example `Weather App - Desktop 01 Now - 2816x1584.png` | Panels and type, Desktop layout | `config/showcase.json`, units (id `interface`) and keys; `kit/02-SUBJECT.md`, The units |
| `ipad-01` to `ipad-16` | `references/approved/screens/ipad/`, 16 files | Panels and type, iPad layout | same |
| `iphone-01` to `iphone-16` | `references/approved/screens/iphone/`, 16 files | Panels and type, iPhone layout | same |
| `lookTargets`, `overviews` | both empty | none | `config/showcase.json`, units (id `interface`) |

- The pictures win on look. `kit/spec/SCREENS.md` wins on words, numbers and behaviour (`kit/spec/SCREENS.md`, 1. How to use this file).
- The pictures are generated plates with real browser type set over them. They fix the look, the layout, the words and the numbers. Nothing of them ships (`AGENTS.md`, What you are making).
- No picture shows motion, a hover, pressed or focus look, or a move between sizes (`kit/spec/SCREENS.md`, 12. What the pictures get wrong or leave out, row 20).
- No picture shows "Add", "Edit", "RECENT", the storm pointer, the warning line on Now, the travelling label, the Short and Glance layouts, or any state of section 5; these are built from `kit/spec/SCREENS.md` and proven by the tests of its sections 2 to 9 (`kit/spec/SCREENS.md`, 12, row 21).
- A critic is handed the unit's still beside its approved key, unmarked, side by side, at the same size. Every close-up is a look comparison and not a camera match (`kit/07-QUALITY-BAR.md`, Judged stills and frames).
- R1 Match runs on `interface`. Never raised as a Match fault: a settled point SP1 to SP35; motion; a word or number (`kit/07-QUALITY-BAR.md`, R1 · Match).
- The five sheets are overviews and never a judging target (`kit/02-SUBJECT.md`, The units).
- Which key each of the four stills is handed beside is not written. See section 11, O2.

MEASURED on the pictures, for the glass and the type zones:

| What | Figure | Source |
|---|---|---|
| Search field's fill on `desktop-01` | about rgb(41, 48, 73), relative luminance 0.032 over a ground of 0.004 | `kit/04-LOOK.md`, 5. Exposure, tone and colour |
| Tab pill's fill on `desktop-01` | about rgb(50, 60, 87) | same |
| Selected tab on `desktop-01` | about rgb(130, 136, 154) | same |
| Field's top edge on `desktop-01` | one bright line about 1 CSS px thick, relative luminance about 0.5 | same |
| What a panel is | "the scene behind it, blurred and lifted to a blue grey, with a lit upper rim and a soft shadow, and never a flat dark box" | same |
| Ground in the zone of the place name and the numeral, three Now pictures (relative luminance, type included) | middle value 0.013 to 0.019; 85th percentile 0.030 to 0.047; against the limit of 0.183 under white type | same |
| Sky on `desktop-01` | 0.004 at the top edge to 0.024 at 200 CSS px down: the sky's own fall toward the zenith, not a shade laid over it. "Build it that way first." | same |
| Dim behind the Search list | about 0.70 on Desktop 15 and 0.73 on iPad 15 | `kit/spec/MOTION.md`, 7.6 Search |

## 3. The frame and the layouts

### 3.1 The frame

- The frame is the rectangle the app draws itself in. For a visitor it is the whole window. In the film and under the review menu it can be any rectangle inside the window, and its size can change smoothly while the app runs (`kit/spec/SCREENS.md`, 2. The three sizes, The frame).
- The app lays itself out from the width W and height H of its own frame, never from the browser window or the device name. Test: a frame of 393 x 852 px inside a 2000 px window draws the iPhone layout (same).
- The frame carries four insets (top, right, bottom, left). For a visitor they come from the device. Under the review menu they come from the size preset (same).

### 3.2 The three reference frames

| Size | Frame, CSS px | Device pixel ratio | Picture, px | Margin | Insets used in the pictures | Source |
|---|---|---|---|---|---|---|
| Desktop | 1408 x 792 | 2 | 2816 x 1584 | 50 px | none | `kit/spec/SCREENS.md`, 2, The three reference frames; `config/showcase.json`, sizes |
| iPad | 1194 x 834 (landscape) | 2 | 2388 x 1668 | 44 px | none | same |
| iPhone | 393 x 852 (portrait) | 3 | 1179 x 2556 | 20 px | top 54 px (status bar), bottom 22 px under the tab pill | same |

- The margin is the clear distance from a frame edge to the nearest type or control (`kit/spec/SCREENS.md`, 2, The three reference frames).
- iPhone status bar (clock at left 34, top 17, 16.5 px; signal, wifi and battery signs at the right) and home bar (134 x 5 px, 8 px above the bottom edge) belong to the device. R01: the app never draws them for a visitor. Under the review menu, `chrome=1` draws them; the clock then shows world time without AM or PM ("7:42") (same).
- R02: things placed at the top sit at the larger of the margin and (top inset + 6 px). On iPhone that gives y 60 with a 54 px inset. The tab pill on iPhone keeps its bottom edge 22 px above the frame's bottom edge on every phone (same).

### 3.3 Which layout a frame gets (R03)

Five layouts. The first test that passes, top to bottom, wins.

| Order | Test on the frame | Layout | Scale s | Source |
|---|---|---|---|---|
| 1 | W at least 1300 px and H at least 634 px | Desktop | min(W / 1408, H / 792) | `kit/spec/SCREENS.md`, 2, Which layout a frame gets |
| 2 | W at least 931 px and H at least 651 px | iPad | min(W / 1194, H / 834) | same |
| 3 | H at least 640 px, W at least 320 px, and either W under 931 px or H at least W | iPhone | min(W / 393, H / 852), held between 1.00 and 1.60 | same |
| 4 | W at least 560 px and H at least 320 px | Short | 1 | same |
| 5 | anything smaller | Glance | 1 | same |

All rows below: `kit/spec/SCREENS.md`, 2, Which layout a frame gets.

| Rule | What the kit says |
|---|---|
| Scaling | Desktop and iPad scale as one piece: every position and size is multiplied by s. Floors: s at least 0.80 on Desktop, 0.78 on iPad; they keep the smallest type at 9.4 px or more |
| Extra room | Goes to the scene. Each block stays fixed to the corner or edge it is nearest in the reference: left blocks to the left margin, right blocks to the right margin, top rows to the top, bottom rows to the bottom, the tab pill to the top centre. The 3D objects stay centred in the room left between the blocks |
| Very wide monitor | The interface never spreads wider than 2.4 times the frame height. Past that it stays centred. Test: at 3440 x 1440 px the left block sits at x 50 s and at 5120 x 1440 px it sits at x 832 + 50 s |
| iPhone layout on a wide frame | A centred column no wider than 0.62 times the frame height. iPad upright (834 x 1194 px) gets the iPhone layout at s 1.40 |
| iPhone layout on a short phone, bands from the top | top inset; 6 px; controls 44 px; 16 px; hero 154 px; 10 px; ring band; 10 px; week 126 px; 10 px; tab pill 44 px; 22 px |
| Ring radius on a short phone | r = (ring band height - 116 px) / 2, at most 120 s. If r would be under 80 px, in order, stopping when r reaches 80 px: the hero numeral drops from 112 px to 88 px (hero band 130 px); the 16 px and 10 px gaps close to 8 px; the week row loses its platform icons (week band 60 px) |
| MEASURED by arithmetic on the bands | 393 x 852 px: ring band 356 px tall (y 284 to 640), r 120 px. 375 x 667 px with a 20 px top inset: band 309 px, r 96 px after all three steps. 360 x 640 px with a 24 px top inset: band 278 px, r 81 px |
| Short layout | Two columns. Text in a left column 300 px wide at the iPhone type sizes; the 3D object fills the rest; the tab pill top centre and the search button top right, both 12 px from the top. Map: the iPhone arrangement with the time bar no wider than 353 px. Warning uses the iPad panel; Search uses the iPhone screen. No reference picture; not a scored unit; must pass the tests of sections 8 and 9 |
| Glance layout | The showcase, the temperature and the condition, nothing else, no controls |
| Fallback for R03 | If the Short layout has not passed its tests by the end of the phase that builds the `interface` unit, frames that would get it get the Glance layout plus the tab pill |
| Smallest frame with the full app | 360 x 640 px (iPhone layout) |
| Test frames | 360 x 640, 375 x 667, 393 x 852, 430 x 932, 834 x 1194, 1024 x 768, 1194 x 834, 1366 x 650, 1408 x 792, 1920 x 1080, 2560 x 1440 and 3440 x 1440 px: no two text blocks overlap, nothing is cut by the frame and every control is at least 44 x 44 px |

### 3.4 Changing size

All rows: `kit/spec/SCREENS.md`, 2, Changing size.

| Rule | What the kit says |
|---|---|
| R04 | A boundary between two layouts has 24 px of give. Test: at H 792 px, sweeping W from 1260 to 1340 px and back changes layout once each way, at 1324 px going up and 1276 px coming down |
| R05, who travels | Each keeps one identity across the layouts and travels to its new place: the tab pill, the search field, the Back pill, the place block, the hero block, each of the four readings, each hour, each day, each fact, the bottom row, the layer row, the time bar, the headline block, each chip, each cell |
| R05, fades | A part with no place in the new layout (the third line of a reading, the sentence on iPhone, hours 7 to 12 on Desktop) fades out in the first half of the move; a part that is new fades in during the second half |
| R05, length | 2 beats when the app is used live. In the film's part `sizes` the length of each size step is the one `kit/spec/MOTION.md` 9.3 gives. Type sizes change smoothly through the move. Under reduced motion the change is a fade |
| Resize frame by frame | The layout is chosen again on every frame and a move already in flight keeps going toward the newest target. Test: a recorded sweep from 393 x 852 to 1408 x 792 px over 8 beats, in two size steps (iPhone to iPad at 1194 x 834 px, then iPad to Desktop), has no frame in which a text block jumps more than 40 px from the frame before |
| Browser zoom | The app steps down a layout instead of cutting anything off. Test: Desktop at 200% zoom (704 x 396 px) draws the Short layout |

## 4. The parts

Read first, for all 16 screens (`kit/spec/SCREENS.md`, 4. Every screen): a part called an object is 3D and lives in the scene; every other part is type or a glass panel in the page, above the scene. The tab pill, the search field and the Back pill are on every screen as its section 3 says. A value that is absent hides its slot and the slots after it close up; no dash or zero stands in.

### 4.1 Glass panels

| Item | What the kit says | Source |
|---|---|---|
| Which panels are glass | The glass panels (tab pill, chips, the Warning sheet, the search list) are glass objects with their own tint, and the same 4.5 to 1 holds for the type on them | `kit/spec/SCREENS.md`, 8, Legibility over any sky |
| Never | A hard box, a flat black panel or a grey bar | same |
| Surfaces | Interface surfaces are never pure black or pure white | `kit/02-SUBJECT.md`, Layout and controls |
| How drawn | The panel's glass is drawn by the canvas, not by the page. Each frame the interface gives the canvas a list of panel rectangles with their corner radius; the canvas fills each with a blurred copy of the scene behind it (the smaller copies of part 1), tints it, bends the picture a little at the rim and lights the edge from `light()`. The page draws only the type, the hairlines and the touch areas on top. The same list carries the icon boxes of the small family (part 11) | `kit/03-METHOD.md`, 15. The interface over the picture |
| Cast glass | Cast glass (the country, the panels) is rough: it reads the blurred copies | `kit/03-METHOD.md`, 1. Glass |
| Named fallback | Panels by the page's own `backdrop-filter` blur with the panel's own tint; if that is slow or uneven on a device, the canvas fills each panel with its smallest blurred copy of the scene under the same tint, with no bend at the rim and no lit edge. A panel is never a flat dark box. Type, layout and slide are unchanged | `kit/03-METHOD.md`, 15. The interface over the picture |
| Test | `panel-register` asserts each panel's glass and its type agree to 1 px at device scale 1 and 2 | same |
| Tint, blur, rim, corner radius | Only the MEASURED fills of section 2 are given. See section 11, O5 | `kit/04-LOOK.md`, 5. Exposure, tone and colour |

Every glass panel the kit places, with its size and place:

| Panel | Desktop | iPad | iPhone | Source |
|---|---|---|---|---|
| Tab pill | 44 px tall; top centre, top edge at the margin | same as Desktop | 44 px tall; bottom centre, bottom edge 22 px above the frame's bottom edge | `kit/spec/SCREENS.md`, 3, The tab pill |
| Back pill | 44 px tall; top left, at the margin | same | same | `kit/spec/SCREENS.md`, 3, Back |
| Search field | top right; 236 x 44 px at rest, 300 x 44 px on Now and when in use | same | a round glass button 44 x 44 px at right 20, top 60; on Search a field at left 20, top 60, 289 x 44 px | `kit/spec/SCREENS.md`, 3, The search field; Screen 15. Search |
| Search list | 300 x 282 px under the field, top 102; six rows 45 px apart; the first row lit | same | rows 56 px apart from y 124, a hairline between rows; no row lit | `kit/spec/SCREENS.md`, Screen 15. Search |
| Time bar | left 540, 818 x 56 px, bottom edge at the margin | left 540, 610 x 56 px, bottom edge at the margin | left 20, top 714, 353 x 52 px | `kit/spec/SCREENS.md`, The Map (screens 9 to 12) |
| Chip label | a glass label 14 px to the right of its dot; up to 12 chips | up to 11 | up to 5 | same |
| Warning sheet | left 50, top 108, 430 x 634 px | left 44, top 108, 430 x 682 px | from top 371 to the bottom, 393 px wide, with a grab bar 36 x 5 px at its top | `kit/spec/SCREENS.md`, Screen 14. Warning |
| "Add" pill (R13) | 28 px tall, 44 px touch height, 12 px to the right of the place name | same | same | `kit/spec/SCREENS.md`, Screen 1. Now |
| Review menu | 320 px wide at the right edge | same | a sheet rising from the bottom | `kit/spec/SCREENS.md`, 10. The review menu |

### 4.2 Type

All rows: `kit/spec/SCREENS.md`, 8, Type.

- One family: Inter, the variable font, shipped with the app. Figures are tabular. No italics anywhere. All type is white or a share of white; the one colour is the light blue of chance of rain.
- Sizes are CSS px in the reference frame. On Desktop and iPad they are multiplied by the scale s. On iPhone they never go under the size given.

| Role | Desktop | iPad | iPhone | Weight | Colour | Used for |
|---|---|---|---|---|---|---|
| hero numeral | 188 | 164 | 112 | 200 | white | `now.temp` on Now; letters pulled together by 0.05 of the size |
| reading | 60, unit 28 | 60, unit 28 | 46, unit 22 | 300 | white, unit 74% white | the large value on a reading page |
| headline | 28 on a 32 line | 28 on a 32 line | 22 on a 25 line | 560 | white | Map, Places, Storm |
| condition | 28 | 28 | 22 | 560 | white | `now.condition` |
| title | 24 | 22 | 20 | 560 | white | place name, page title |
| value | 17 | 17 | 15 | 600 | white | readings on Now, facts, hours, days |
| sentence | 16 | 16 | 14 | 500 | white | written sentences |
| body | 15 | 15 | 14 | 450 | 76% white | date line, feels line, lines under a headline |
| line | 15 | 15 | 13 | 500 | white | the line under a reading ("From the west") |
| row word | 15 | 15 | 13 | 500, lit 600 | 74% white, lit white | tab pill, bottom row, layer row |
| second line | 13 | 13 | 12 | 500 | 74% white | low temperature, third lines, chip notes |
| unit | 13 | 13 | 11 | 500 | 74% white | "mph", "%", "in", 3 px after the value (1 px for "%") |
| label | 12 | 12 | 11 | 600 | 85% white; white on NOW and TODAY | small capitals labels, letters spread by 0.06 of the size |
| chance of rain | 13 | 13 | 12 | 600 | #9ad6ff | the percent under a temperature |

- The hero numeral shrinks to fit when the value has three characters before the degree sign ("103°", "-12°"). On iPhone it does not go under 88 px.
- Every piece of type carries one soft shadow: 1 px down, 14 px of blur, colour rgb(4, 6, 22) at 60%. It has no visible edge.
- R44: with the device's text size raised, every role except the hero numeral and the reading is multiplied by f = the device's base text size divided by 16 px, held between 1.0 and 1.3.
- The font is Inter, under the SIL Open Font License 1.1. A copy and its licence text are in `references/drafts/layouts/fonts/` (`InterVariable.ttf`, `LICENSE.txt`). The licence text ships beside the font in `public/fonts/` (`kit/06-ASSETS.md`, Third-party files, Where to look).
- The type role of the Back pill's word, of the search field's words and of the time bar's labels is not named. See section 11, O7.

### 4.3 Spacing

All rows: `kit/spec/SCREENS.md`, 8, Spacing.

| Rule | What the kit says |
|---|---|
| Margins | 50 px on Desktop, 44 px on iPad, 20 px on iPhone, to the nearest type or control. Nothing but scene crosses a margin, with one named exception: the foot line of Places (R51) |
| Gaps | All gaps are multiples of 4 px. Blocks that share a row share a baseline. Blocks that share a column share a left edge |
| The column module | Every column of the hours, the days and the hour charts has the same four rows in the same order: label, picture, value, second line. A row with nothing in it stays empty at full height |
| Column sets | Same width, same gap; the gap between two neighbours never differs from another gap in the same set by more than 1 px. A set placed over another uses the same count or a clean half of it. Never six over seven |
| No tangents | Two parts either overlap by at least 12 px, on purpose, or keep at least 12 px apart. Type never touches a bright edge of an object: it is clear of it by 12 px or sits fully inside a calm zone |
| Test | At each of the three reference frames, on each of the 16 screens: equal column widths, gaps within 1 px, shared baselines within 1 px, and no two boxes closer than 12 px unless listed as an intended overlap |

### 4.4 Legibility over any sky

| Rule | What the kit says | Source |
|---|---|---|
| The rule | Every text block has a contrast of at least 4.5 to 1 against what is behind it, in every weather kind, at every hour, at every size. The weather is never dimmed as a whole to get there | `kit/spec/SCREENS.md`, 8, Legibility over any sky |
| Three means, in order | First, composition: calm dark zones (the upper left, the lower band, the sides of the Map). Second, a soft shade: where a kind is bright behind type (`sunny`, `hot`, `snow`, `blizzard`, `fog`, `haze`, `dust`), the scene itself darkens that zone, in the scene's own colour, with a fall-off so wide that no edge can be seen. Third, the shadow on the type | same |
| MEASURED limits (WCAG 2.1 contrast formula, grey ground) | Ground's relative luminance at most 0.183 under white type, 0.141 under 85% white, 0.115 under 76% white, 0.109 under 74% white and 0.099 under #9ad6ff. 0.183 is a mid grey of 119 out of 255 | same |
| R45 | The ground under a text block is judged by its bright end, the 95th percentile of luminance inside the block's box, not its mean | same |
| Test | The 25 kinds on Now at the three reference frames (75 frames), and the other 15 screens at the three frames at four hours (06:00, 12:00, 19:42, 23:00): drawn once with type hidden and once with type; for every text block the contrast is at least 4.5 to 1. The same test runs on one frame in the middle of each move between two weather kinds | same |
| UNKNOWN | Whether composition and the soft shade are enough in `blizzard`, `fog` and `snow` at noon on iPhone. Phase 3 runs the test on those three. If it fails: for those kinds only, the scene's shade deepens until the test passes, and the picture's brightness in the type zones is given up before the type is | same |
| How the soft shade is made | The interface gives the canvas the rectangle of every text block each frame (with the panels' list). Where the brightest part of the scene inside a rectangle is over the limit, the scene darkens that zone in its own colour, with a fall-off of at least 48 CSS px, and only as far as the limit asks. The amount is a formula of the kind, the hour and the layout, found ahead of time by the test and kept in a table | `kit/03-METHOD.md`, 15. The interface over the picture |
| Layering | Type and panels sit above the scene and never under falling weather. Nothing falls in front of an instrument's reading | `kit/02-SUBJECT.md`, States, variants, or progression |
| When type is hard to read | View `ground`. A bright thing stands in a type zone; move it by composition before any shade | `kit/04-LOOK.md`, 10. The ladder |

### 4.5 The tab pill

All rows: `kit/spec/SCREENS.md`, 3, The tab pill, unless a row names another place.

| Item | What the kit says |
|---|---|
| Words | Three: "Now", "Map", "Places" |
| Make | A glass pill 44 px tall; each word sits in a 36 px tall inner pill with 20 px of padding left and right; the lit one has a brighter inner pill and white type, weight 600 |
| Place | Desktop and iPad: top centre, top edge at the margin. iPhone: bottom centre, bottom edge 22 px above the frame's bottom edge |
| MEASURED on iPhone 16 | The tab pill spans x 81 to 312 and y 786 to 830 (10 px grid, about 3 px either way) (`kit/spec/SCREENS.md`, Screen 16. Places, R51) |
| Taps | A word that is not lit opens that tab's root screen (Now, Map, Places). The lit word on a sub-screen returns to the root. The lit word on the root does nothing |
| Map tab | Reopens the map where it was left: same layer, view and step, for as long as the app stays open |
| Which word is lit | Follows the journey table (`kit/spec/SCREENS.md`, 3, Every screen, how it is reached and left): Now for screens 1 to 8; Map for screens 9 to 14; Places for screen 16 and the Sources page; on Search the word of the screen underneath, dimmed with that screen |
| Hidden | Only under the Warning sheet on iPhone and on the iPhone Search screen |
| Short layout | Top centre, 12 px from the top (`kit/spec/SCREENS.md`, 2, Which layout a frame gets) |
| In the opening | Arrives last (`kit/spec/SCREENS.md`, 11. The installed app, R47) |
| Judged | Where one is, which tab is on, and that it is glass and not a box (`kit/07-QUALITY-BAR.md`, R8 · Interface) |
| Width | Not given, on any layout. See section 11, O6 |

### 4.6 The Back pill

All rows: `kit/spec/SCREENS.md`, 3, Back, unless a row names another place.

| Item | What the kit says |
|---|---|
| Make and place | A glass pill 44 px tall at the top left, at the margin |
| Words | "‹ Now" or "‹ Map", and "‹ Places" on the Sources page |
| R08 | Back goes up a fixed tree, not back through history: Tonight, This week and the five reading pages go to Now; Storm and Warning go to the Map; the Sources page goes to Places. The browser's own Back button follows history as usual |
| Escape | Does what the topmost of these would do: close the Warning sheet, leave Search, or press the Back pill |
| Swipe | There is no swipe-from-the-edge gesture of the app's own; the device's gesture is left alone |
| Which screens carry it | Screens 2 to 8: "‹ Now". Screens 13 and 14: "‹ Map". Sources: "‹ Places". Screens 1, 9 to 12 and 16: none. Screen 15: none; "Cancel" on iPhone (`kit/spec/SCREENS.md`, 3, Every screen, how it is reached and left) |
| Width, padding, type | Not given. See section 11, O6 and O7 |

### 4.7 The search field, and Search

| Item | Desktop | iPad | iPhone | Source |
|---|---|---|---|---|
| At rest | A glass field at the top right, 236 x 44 px, with the `search` glyph at its left and the words "Search a city" | same | A round glass button 44 x 44 px at right 20, top 60, holding the `search` glyph and no words | `kit/spec/SCREENS.md`, 3, The search field |
| On Now and when in use | 300 x 44 px | same | (button) | same |
| On Search (screen 15) | top right, 300 x 44 px: the `search` glyph, the typed text, the text cursor, a round clear button 18 px wide | same | left 20, top 60, 289 x 44 px, the same parts | `kit/spec/SCREENS.md`, Screen 15. Search |
| Cancel | none | none | "Cancel" at the right of the field | same |
| List | 300 x 282 px under the field, top 102; six rows 45 px apart; the first row lit | same | rows 56 px apart from y 124, a hairline between rows; no row lit | same |
| Behind | The screen underneath, not moved, dimmed evenly to 0.72 of its brightness (a starting number) | same | A plain dark screen, no scene | same |
| Keyboard | none | the device's own | the device's own, from y 561 on iPhone 15 | same |
| Short layout | The search button top right, 12 px from the top | | | `kit/spec/SCREENS.md`, 2, Which layout a frame gets |

All rows below: `kit/spec/SCREENS.md`, Screen 15. Search, unless a row names another place.

| Rule | What the kit says |
|---|---|
| Opens | Focusing the field or tapping the button opens Search (screen 15). The "/" key does the same on any screen (`kit/spec/SCREENS.md`, 3, The search field) |
| Typed text | On the showcase day "Sea". The typed letters are white, weight 600, in each name; the rest of the name is 74% white |
| Results | By prefix of the city name, then by population, largest first, six at most, United States only. Results appear from the first letter. A row's icon and temperature appear when they arrive; the row does not wait for them |
| R31 | With an empty field the list shows the last six places opened, under the label "RECENT"; with none, no such rows. Until location is on, the first row of the empty list is the location control: the `pin` glyph and "Use my location" |
| Keys | Down and Up move the lit row; Enter opens the lit row, or the first row when none is lit; Escape leaves Search. The clear button empties the field and keeps the cursor in it. "Cancel", a tap outside the list on Desktop and iPad, and Escape all return to the screen underneath. The search key of the iPhone keyboard opens the first row |
| By address alone | Search stands over Now for the place in view, and leaving it returns to Now. Test: a fresh load of `/search` draws the same picture as Search opened from Now, and Escape then leaves Now on screen |
| Choosing a row | Makes that city the place in view and opens its Now. It is not saved until "Add" is tapped there (R13) |
| R32 | The iPhone keyboard is the device's own and is never drawn by the app. In the film the frame is taken with `chrome=1`, which draws a keyboard plate for that shot only |
| Clear button target | The clear button 18 px wide has a 44 px target centred on it (`kit/spec/SCREENS.md`, 9, Touch and pointer) |

### 4.8 The time bar

| Item | Desktop 9 to 12 | iPad 9 to 12 | iPhone 9 to 12 | Source |
|---|---|---|---|---|
| Size and place | left 540, 818 x 56 px, bottom edge at the margin | left 540, 610 x 56 px, bottom edge at the margin | left 20, top 714, 353 x 52 px | `kit/spec/SCREENS.md`, The Map (screens 9 to 12) |
| Labels | every third step: "NOW", "11 PM", "2 AM", "5 AM", "8 AM", "11 AM", "2 PM", "5 PM", "8 PM" | same | every sixth: "NOW", "2 AM", "8 AM", "2 PM", "8 PM" | same, The time bar |
| Short layout | The time bar no wider than 353 px | | | `kit/spec/SCREENS.md`, 2, Which layout a frame gets |

All rows below: `kit/spec/SCREENS.md`, The Map (screens 9 to 12), The time bar, unless a row names another place.

| Rule | What the kit says |
|---|---|
| Make | A glass pill with a round play button at its left, then 25 ticks, one per hour step from 0 to 24, every third tick taller, and a knob |
| Steps | Step 0 is NOW and stands in for the nearest whole hour h0; step k is h0 + k hours |
| R26 | The hours on the bar are in the time zone of the place in view and carry no zone letters. A storm note keeps its own zone letters |
| R27, play | One hour step per beat. The knob runs from step 0 to step 24 in 6 bars (24 beats), holds 2 beats at step 24, and returns to NOW in 6 beats at a constant 4 hours per beat. One play is 8 bars, and it repeats until paused |
| R27, fallback | If the limit of `kit/spec/MOTION.md` 9.5 is halved, the return takes 12 beats at 2 hours per beat, the knob rests 2 beats at NOW, and one play is 10 bars |
| Drag and tap | Dragging the knob or tapping the bar goes to a step: the time shown follows the knob, and the light of day and night on the map follows no faster than 4 hours per beat |
| Keys, bar in focus | Left and Right move one step, Home returns to NOW, Space plays or pauses |
| Test | k beats after play is pressed the knob is on step k, for k 0 to 24; it is still on step 24 at 26 beats and back on step 0 at 32 beats; back on step 0 at 38 beats in the fallback case |
| Away from step 0 | The stamp reads "FORECAST · FRI 2 AM"; the headline and the line are hidden; each chip shows its forecast value for that step or no value |
| Fewer than 24 steps | The ticks past the last one are dim and cannot be reached |
| In the address | `step`, 0 to 24; 0 is NOW; absent 0 (`kit/spec/SCREENS.md`, 3, Addresses) |
| Read aloud | time bar: slider, "Map time"; value "Now" or "Friday 2 AM". Play control: button, "Play the next 24 hours" or "Pause" (`kit/spec/SCREENS.md`, 9, Names read aloud) |
| In the parts register | "The cast-glass country, its four layers, the edge of night, the chips, the time bar" is listed under `map`, and "the time bar" under `interface` as well. See section 11, O8 (`kit/03-METHOD.md`, The parts register and fallback chain) |

### 4.9 Row words: the bottom row and the layer row

| Item | Desktop | iPad | iPhone | Source |
|---|---|---|---|---|
| Bottom row of the reading pages | "Wind", "Humidity", "Pressure", "Sun", "Moon", 15 px, 24 px apart; left edge at the margin, top 715 | left edge at the margin, top 763 | 13 px, 22 px apart; centred, at y 742, above the tab pill | `kit/spec/SCREENS.md`, 3, The bottom row of the reading pages |
| Layer row | "Rain", "Temperature", "Wind", "Cloud"; left 50, top 116 | left 44, top 110 | left 20, top 676 | `kit/spec/SCREENS.md`, The Map (screens 9 to 12) |

- The lit word is white, weight 600, with a 2 px underline; the others are 74% white. The layer row is styled like the bottom row (`kit/spec/SCREENS.md`, 3, The bottom row of the reading pages; The Map (screens 9 to 12)).
- Tapping a word changes the reading page without leaving the row. R09: on iPad and iPhone a sideways swipe on the instrument moves one page along the row. Left and Right arrow keys do the same when the row has focus. The app remembers the reading page last opened for as long as it stays open (`kit/spec/SCREENS.md`, 3, The bottom row of the reading pages).
- A bottom-row word has a 44 px target centred on it (`kit/spec/SCREENS.md`, 9, Touch and pointer).

### 4.10 The Warning sheet and the chips, as glass panels

These two are named as glass panels (section 4.1) and listed in the parts register under `storm` and `map` (`kit/03-METHOD.md`, The parts register and fallback chain). See section 11, O8.

| Item | What the kit says | Source |
|---|---|---|
| Warning sheet, sizes | Desktop: left 50, top 108, 430 x 634 px. iPad: left 44, top 108, 430 x 682 px. iPhone: from top 371 to the bottom, 393 px wide, with a grab bar 36 x 5 px at its top | `kit/spec/SCREENS.md`, Screen 14. Warning |
| Close button | Round, 20 px in from the sheet's top right | same |
| R30 | The sheet scrolls inside itself on every size. On iPhone it rests at top 371 and can be dragged up to top 104; dragging it down past top 500 closes it | same |
| Closing | The close button, the Escape key, a tap on the storm outside the sheet, or the drag down on iPhone. Closing returns to Storm. The Back pill goes to the Map. On iPhone the sheet covers the tab pill | same |
| Scene | Opening the sheet moves nothing in the scene. The scene is not dimmed outside the sheet's own shadow | same |
| Chip | A dot on the city and a glass label 14 px to its right: name (88% white), value (white, weight 600), note (76% white). The dot is 6 px; the selected one is 10 px with a halo and its label is darker with a light edge. A city under a warning has a violet dot and a 28 px leader line to its label | `kit/spec/SCREENS.md`, The Map (screens 9 to 12), Chips |
| Chip, collisions (R24) | Placed to the right of its dot; if it would come within 8 px of a chip already placed, a text block, the legend, the layer row, the time bar, the tab pill or the margin, it is tried to the left; if it still collides it is left out, and so is its dot | same |
| Chip target | A chip label 22 px tall has a 44 px target centred on it | `kit/spec/SCREENS.md`, 9, Touch and pointer |

### 4.11 The review menu

All rows: `kit/spec/SCREENS.md`, 10. The review menu, unless a row names another place.

| Item | What the kit says |
|---|---|
| For whom | Brandon and the film. Opened only by the address query `review=1`. No visible control, corner, gesture or key opens it for a visitor. Test: without `review=1` the page holds no element of the menu, and no key or gesture adds one |
| Make | A glass panel, 320 px wide at the right edge on Desktop and iPad, a sheet rising from the bottom on iPhone |
| R48 | With `review=1` set, the backquote key hides and shows it |
| Sets nine things | Each is the address query of section 3 and nothing more |
| A change | Is a move like any other (law M11): the weather turns, the layout travels, nothing jumps |
| Never in a frame | `mode=capture` does not draw it even with `review=1`. Test: a capture frame with `review=1` equals the same frame without it |
| Its own type and controls | Type follows section 8; controls follow section 9 |
| Tab order | Out of the tab order, never offered to a visitor and never in a film frame (`kit/02-SUBJECT.md`, What a visitor can do) |

| Setting | Choices | Query |
|---|---|---|
| weather kind | the 25 showcase keys, or "as the data says" | `kind` |
| time of day | any minute; presets dawn 05:32, noon 12:00, the showcase moment 19:42, dusk 20:30, night 23:00 | `time` |
| size | Desktop 1408 x 792, iPad 1194 x 834, iPhone 393 x 852, or any W x H | `size` |
| place | the saved places, the eleven anchor cities, or a search | `place` |
| screen | the 16 screens and the Sources page | the route, with `layer` |
| map layer | Rain, Temperature, Wind, Cloud | `layer` |
| data | Showcase, Live, or one of the recorded days on hand (`kit/spec/DATA.md` 10.12) | `data`, `recorded` |
| device bars | drawn or not | `chrome` |
| state | the true state, or one of the eleven of section 5 | `state` |

- `kind`, `time`, `size`, `chrome` and `state` work without `review=1`, so a film shot needs no menu (`kit/spec/SCREENS.md`, 3, Addresses).
- `diag=<name>` is not one of the review menu's settings; it is ignored unless the mode is `capture` (`kit/04-LOOK.md`, 9. Diagnostic views).

### 4.12 The installed app

All rows: `kit/spec/SCREENS.md`, 11. The installed app, unless a row names another place.

| Item | What the kit says |
|---|---|
| Name under the icon | `Weather` (`app.shortName`). The name, the icon and the opening carry no maker's name and no line about how the app was made |
| Page title and full name | `Weather App` (`AGENTS.md`, Conventions; `config/showcase.json`, app) |
| Icon | The app's own glass cloud, lit from the upper left, on a deep blue ground, with no words and no frame. A still frame of the real 3D cloud, not a drawing |
| R46 | Working ground colour #0b1f4a until `kit/04-LOOK.md` names the deep blue of the sky; that file wins |
| Icon sizes | 180 x 180, 192 x 192 and 512 x 512 px, plus a 512 x 512 px version with the cloud inside the centre 80% |
| Installed | Full screen: no address bar, no browser buttons. The scene runs under the status bar to the top edge and under the home bar to the bottom edge; type and controls keep to the insets (R02). The device's bar text is white |
| Never | An install button, banner or hint of its own |
| R47, first launch | 2 bars of the app's own clock, 8 beats. Beat 1: the deep blue of the icon fills the frame, the glass cloud holds where the icon was, and the place and the temperature stand in type from the first frame when data is on hand. Beats 2 to 4: the blue opens into the sky of the hour, the water comes in under it, and the cloud becomes the showcase. Beats 5 to 8: its weather starts on beat 5, and the rest of the interface arrives, a quarter beat apart, in this order: condition, readings, hours, week, tab pill last |
| R47, `rainbow` | `bow.shoot` launches on beat 7 and lands on beat 8 |
| Who owns what | This file owns the order of arrival; `kit/spec/MOTION.md` 9.3 owns the lengths |
| No data | The opening never waits for data. If none has come by the end of beat 4 the cloud stays a cloud and `first-open` holds; the cloud then turns into the showcase over 2 beats |
| Later launches | 2 beats (cloud to showcase, interface with it). Coming back within 30 minutes: no opening. Any tap or key ends the opening at once and loses nothing |
| Reduced motion | The opening is a 1-beat fade from the blue to Now |
| Where it opens | On Now for the current place; with location off, on the place last in view; on a first open, on Denver, Colorado. An address that names another screen opens that screen, with the 2-beat opening |
| No connection | The shell (scene, interface, fonts, the last stored data) opens with no connection |
| Test | Opened at the manifest's start address in the iPhone frame with the display mode forced to standalone: the ground of the first frame, clear of the cloud and the type, is the icon's ground colour within 2 of 255 per channel; with data on hand the first frame holds the place and the temperature; the frame at the end of beat 8 equals Now; no frame between holds a browser bar, a blank frame or a spinner; the second launch reaches Now in 2 beats |

## 5. States and behaviour

### 5.1 Hover, pressed and focus

| Item | What the kit says | Source |
|---|---|---|
| Where the looks come from | The app's own state, never the browser's hover rule, so a film frame can show them | `kit/spec/SCREENS.md`, 4. Every screen |
| Hover, type | On Desktop a control under the pointer brightens its type to full white | same |
| Pressed, type | A pressed control dims to 80% for as long as it is held | same |
| Hover, object | In half a beat: a medium object rises 3% of its height as a rigid whole and its rim brightens 15% (start). Small things brighten only | `kit/spec/MOTION.md`, 9.6 Hover and pressed |
| Pressed, object | Within one frame: the object sinks 2% and a ring of light spreads over the glass from the point touched, taking 1 beat | same |
| Release | Back to rest in 1 beat with `spring` | same |
| Focus ring | A white ring 2 px thick, 2 px clear of the control, with the control's own corner shape. It shows only for keyboard use. It follows a control that travels (R05). It is never the browser's default ring | `kit/spec/SCREENS.md`, 9, Keyboard |
| Controls and states | Every control works by keyboard, has an accessible name, shows focus, and covers rest, hover, focus, pressed, selected, loading, and disabled states | `kit/02-SUBJECT.md`, Layout and controls |
| Nothing depends on hover | Whatever hover shows on Desktop (a chip's note, the travelling label of R16) a tap or focus shows too | `kit/spec/SCREENS.md`, 9, Touch and pointer |
| In code | Hover and pressed looks come from state, never from `:hover` or `:active` | `kit/03-METHOD.md`, 17. The film machinery |
| Judged | Each control shows all three; focus can be seen over any sky; the order of focus is the order of the screen | `kit/07-QUALITY-BAR.md`, R8 · Interface |

### 5.2 Keyboard

All rows: `kit/spec/SCREENS.md`, 9, Keyboard.

| Rule | What the kit says |
|---|---|
| Order on every screen | Back pill, tab pill, search field, then the content in reading order (left to right, top to bottom), then the bottom row, layer row or time bar |
| Groups | Tab moves between groups. Inside a group (tab pill, bottom row, layer row, hours, days, chips, cells, search rows) the arrow keys move and the group keeps one stop. Enter or Space acts. Escape goes Back, closes Search or closes the Warning sheet |
| 3D controls | Each 3D control (an hour sculpture, a pillar, a chip, a storm cell, a dome, an instrument) has a real page control of the same size lying over it |
| Focus on open and close | When a screen opens, focus goes to its title. When a sheet or Search closes, focus returns to the control that opened it |
| Test | With a keyboard alone, starting on Now, a script reaches all 16 screens and the Sources page and returns, and the focus ring is inside the frame and unobscured at every stop |

### 5.3 Touch and pointer

All rows: `kit/spec/SCREENS.md`, 9, Touch and pointer, unless a row names another place.

| Rule | What the kit says |
|---|---|
| Target | Every control has a touch target of at least 44 x 44 px, at every size, whatever the size of the part that is drawn |
| Overlap | Where two targets overlap, the tap goes to the control whose drawn centre is nearest. Two drawn parts of different controls are at least 8 px apart |
| Two fingers, paths | Nothing needs two fingers or a path |
| R10 | With a pointer only, dragging any large object turns the view by up to 15 degrees left or right and 8 degrees up or down, and it eases back on release. A finger never turns the view (`kit/spec/SCREENS.md`, 4. Every screen) |
| Wheel | The mouse wheel and two-finger scroll do nothing except on the Map (zoom), in the Warning sheet, in the Search list and on the Sources page (scroll) (`kit/spec/SCREENS.md`, 4. Every screen) |
| Test | Section 2's frame list, every control measured at 44 x 44 px or more |

### 5.4 Names read aloud, for this unit's parts

All rows: `kit/spec/SCREENS.md`, 9, Names read aloud. The full table is there and is not copied.

| Part | Role | Name, with showcase values |
|---|---|---|
| layer row | tabs | "Map layer"; "Rain, selected" |
| time bar | slider | "Map time"; value "Now" or "Friday 2 AM" |
| play control | button | "Play the next 24 hours" or "Pause" |
| Warning sheet | dialog | "Severe thunderstorm warning" |
| search field | search box | "Search a city" |
| the word "Sources" on Places | link | "Sources. Opens the sources page." |
| small icons and glyphs | none | hidden; the words beside them carry the meaning |

- A screen reader hears whole words, never the short forms.
- Test: the page's accessibility tree at each of the 16 screens and on the Sources page holds every name in that table and no control without a name.
- The table gives no name for the tab pill or the Back pill. See section 11, O12.

### 5.5 Addresses

| Rule | What the kit says | Source |
|---|---|---|
| R06 | Every state a visitor or the film can reach has an address, and an address alone draws the same screen every time | `kit/spec/SCREENS.md`, 3, Addresses |
| Routes | `/`, `/tonight`, `/week`, `/wind`, `/humidity`, `/pressure`, `/sun`, `/moon`, `/map`, `/storm`, `/warning`, `/search`, `/places`, `/sources` | same |
| R07 | Routes are real paths. Fallback: the same names after `#/`. UNKNOWN which: Phase 0 opens `/map` directly on the working host | same |
| Unknown address | Draws Now. An address for a storm that no longer exists draws the Map centred where the storm was | same |
| Queries the interface reads for its own parts | `size` (`desktop`, `ipad`, `iphone` or `WxH`), `chrome` (`1`), `state`, `review` (`1`), `q`, `step`, `layer`, `page` | same |

### 5.6 States no picture shows

R36: eleven states, each forced with `state=` and its name: `first-open`, `loading`, `location-off`, `outside-us`, `offline`, `stale`, `source-down`, `no-storm`, `no-places`, `no-match`, `storm-ended`. None uses a spinner, a grey box, a red colour or an exclamation mark (`kit/spec/SCREENS.md`, 5. States no picture shows). The table of what each shows and its exact words is there and is not copied. Lines that touch this unit's parts:

| Item | What the kit says | Source |
|---|---|---|
| `first-open` | Shows the tab pill and the search field; no numbers and no empty boxes. None for 4 beats; then "Reading the sky." where the condition goes | `kit/spec/SCREENS.md`, 5. States no picture shows |
| `offline` | The map does not play | same |
| R49, the data note | One short phrase, with no full stop, in body type at 76% white, after a raised dot. One note at a time | same |
| Test | Each state, forced by address at each of the three sizes, shows exactly the words given, passes the contrast test of section 8, and passes the motion test of law M1 | same |
| Phase 4 lane | The states of section 5 are built in Lane 4, the data; it is not a unit | `kit/08-BUILD-ORDER.md`, Phase 4 · The remaining units (build team) |

### 5.7 Reduced motion, the interface only

All rows: `kit/spec/SCREENS.md`, 9, Reduced motion, the interface only.

- The weather never stops; law M1 holds with reduced motion on.
- With the device's setting on: moves between screens, places, sizes and layouts become fades of 1 beat with no travel; the Warning sheet and Search fade in; numbers change by a fade, never a roll; the Map does not play by itself and plays only when the play control is pressed; the view does not ease or drift after a drag; the opening is a 1-beat fade.
- Test: with the setting on, no interface part changes position between two frames except under the finger, and the motion test of law M1 still passes for the scene.

### 5.8 With no WebGL

- The interface in type stands over a still picture of the kind (one per kind, in `public/stills/`), with one sentence where the note goes: "This device cannot draw the live sky." (`kit/02-SUBJECT.md`, What a visitor can do).
- Fallback with no WebGL: plain HTML and CSS Modules over a still picture of the kind (`kit/05-ARCHITECTURE.md`, Stack).

## 6. Motion

### 6.1 The laws that bind this unit

All rows: `kit/spec/MOTION.md`, 1.2 The motion laws.

| Law | What it says for this unit |
|---|---|
| M2 | Two clocks and no other. Nothing reads a wall clock directly |
| M3 | The state of every object at motion time t comes from t and a fixed seed alone |
| M4 | Motion is written in bars and beats. Live, one beat is 1 second (`motion.liveBeatSeconds`) and one bar is 4 beats |
| M10 | When the device asks for reduced motion: no camera moves, no slides, no flashes; screens change by a fade |
| M11 | No hard cuts inside the app. A change of weather kind, of place, of screen or of size is a move, never a jump, and the weather keeps falling while the layout changes |

### 6.2 The words for how a move goes

All rows: `kit/spec/MOTION.md`, 9.1 The words for how a move goes.

| Word | Plain meaning |
|---|---|
| `settle` | Fast at first, slow to stop. Three quarters of the way is covered in the first half of the time |
| `swell` | Slow to start and slow to stop |
| `spring` | As `settle`, but it passes its mark by no more than 5% and comes back once |
| `steady` | Constant speed. Only for things that follow a clock or a finger |
| `form` | How rigid glass arrives, in 2 beats. Beat 1: vapour gathers into the object's outline. Beat 2: the glass clears from its core outward |
| `unform` | The reverse, in 2 beats |

### 6.3 Laws for every move

All rows: `kit/spec/MOTION.md`, 9.2 Laws for every move (M11).

- One sea and one sky, never cut, reset or redrawn from the start. Motion time never restarts.
- Live, a touch is answered within one frame and the move starts at once. The move is lengthened by up to 1 beat so that it ends on a beat. In the film every move starts and ends on the beat its cue names.
- Events are held off during a move and start again on the first beat after it.
- Reduced motion: every move becomes a 1-beat fade from the old screen to the new. Nothing slides, grows or travels, and the camera does not move.

### 6.4 The moves and their lengths

All rows: `kit/spec/MOTION.md`, 9.3 The moves.

| Move | Length | Ease |
|---|---|---|
| Opening, first launch | 2 bars | `swell` for the sky and the light; `bow.shoot` as 3.6 gives it; `form` as defined |
| Opening, later launches | 2 beats; none when the app is come back to within 30 minutes | `swell` |
| Opening, film | 2 beats, then 2 bars | `swell` |
| Kind to kind | 1 bar, from a bar line in the film | `swell` |
| Place to place | 1 bar | `settle` for the slide, `swell` for the sky |
| Screen to screen | 1 bar between screens; 2 beats for tabs, sheets and lists | `swell` for what travels and for the camera |
| Size to size | Live: follows the window's edge every frame, with a 2-beat re-flow when a size boundary of `kit/spec/SCREENS.md` is crossed. Film: the change has no length of its own. The phone's pane is the whole frame on `sizes:phone`, it reaches iPad size on `sizes:ipad` and desktop size on `sizes:desktop`. Each step ends on its cue and takes the time between the cues in `cut/cues.json`, never less than 2 beats | `swell` |
| Hour to hour | 1 bar, or the hours moved ÷ 4 in beats where that is more | `swell` |
| Dragging the hours | As long as the finger is down; lands on a beat | `steady` under the finger, `spring` on letting go |
| Hover and pressed | Hover half a beat; pressed within one frame; release 1 beat | `settle` in, `spring` out |
| Scroll | Follows the finger; the stop takes up to 2 beats | `steady` under the finger, `settle` to the stop |

- Screen to screen: something always travels from the old screen to the new. The rest of the old screen leaves by `unform` in beats 1 and 2 and the rest of the new arrives by `form` in beats 3 and 4.
- In the first-launch opening the rest of the interface arrives by `form`, a quarter beat apart, in the order: condition, readings, hours, week, the tab pill last.

### 6.5 Screen to screen: what travels, where a panel is the thing

All rows: `kit/spec/MOTION.md`, 9.4 Screen to screen: what travels. The other rows of that table are about objects and are in the sheets of their units.

| From, to | What travels |
|---|---|
| Instrument to instrument (tabs) | The camera holds. Nothing travels across the screen. In 2 beats the old instrument clouds over and its vapour clears into the new one. The sea and the chart's frame stay |
| Storm to Warning | The warning sheet (section 8.4), 2 beats. The camera holds and the scene does not move |
| Any screen to Search | The camera holds and the scene does not move. The list (section 7.6), 2 beats. Choosing a row closes the list, then place to place |
| Going back | The same move run the other way |

### 6.6 Size to size

| Item | What the kit says | Source |
|---|---|---|
| Phone to tablet | The pane widens; the ring keeps its size and slides and rises as a whole to its iPad place; the six labels iPhone does not show fade up as the ring reaches its iPad place | `kit/spec/MOTION.md`, 9.3 The moves |
| Tablet to desktop | The first six hour sculptures lift off the ring, travel to the hours list and settle there at list size; the rest and the ring leave by `unform`; the readings and the platforms row slide to their desktop places | same |
| Wider to narrower | The reverse | same |
| Weather | Never stops: the same drops keep falling through the whole change, on the same seeds, and motion time runs on | same |
| Camera | Eases from one layout's rest values to the other's over the move, by `swell`. Live the move takes 2 beats | `kit/spec/MOTION.md`, 12.12 A change of layout |
| Test | In a recorded sweep from 393 × 852 to 1408 × 792 px, the horizon is level in every frame, the count of falling drops never falls to zero, and the sculpture's drawn width changes by no more than 6% from one frame to the next | same |
| How it is made | Every element of the interface has one name in every layout. When the layout changes, each element's old and new rectangles are measured and the element travels between them on the app clock. No element is animated by a browser transition that the app clock cannot set | `kit/03-METHOD.md`, 15. The interface over the picture |
| In `capture` | The 24 px of give makes the layout depend on where the frame's size came from, so the layout at frame `n` is found by running the frame's sizes from frame 0 without drawing | same |

### 6.7 Scroll

All rows: `kit/spec/MOTION.md`, 9.7 Scroll.

- Panels follow the finger one for one. The scene behind moves as one rigid whole at 30% of that (start), by shifting the frame.
- Let go, the panels glide and stop with `settle` in up to 2 beats. At either end they pass the edge by no more than 5% and `spring` back in 1 beat.
- The Warning sheet and the Search list are not such panels: while either is open, or is scrolled inside itself, the scene does not move.
- Reduced motion: the scene behind does not move with the panels.
- Test: during a scripted scroll the count of falling drops in the scene is unchanged and the cut check of section 11.2 passes.

### 6.8 The Search list, the Warning sheet and the time bar in motion

| Part | What the kit says | Source |
|---|---|---|
| Search list, lit row | Its light moves to the row under the pointer, finger or arrow key in half a beat, fast at first and slow to stop | `kit/spec/MOTION.md`, 7.6 Search |
| Search list, arrival | By `form` in 2 beats; its rows fade up top to bottom a quarter beat apart. Results that change while typing cross-fade in half a beat; rows never jump | same |
| Search, dim | The Now behind dims evenly to 0.72 of its brightness, a starting number. The camera holds and the scene does not move | same |
| Search, cursor | The text cursor's light falls to 40% and returns once per beat; it never goes fully out | same |
| Search, iPhone keyboard | Rises in 2 beats and the list sits above it. Closing takes 2 beats: rows fade, the list leaves by `unform`, the dim lifts | same |
| Search, reduced motion | The list, the keyboard and the dim change by a 1-beat fade. The lit row moves at once | same |
| Search, test | Outside the list and the field, the picture with the list open equals the picture with it closed at the same motion time, darkened to 0.72: nothing has moved, within 1 px, and the mean brightness is 0.72 of the closed picture's within 0.03 | same |
| Warning sheet, arrives | In 2 beats, fast at first and slow to stop: from the left edge on desktop and iPad, from the bottom on iPhone. The sheet's text fades up over the second beat | `kit/spec/MOTION.md`, 8.4 The Storm page: the warning sheet |
| Warning sheet, while open | The storm's `lightning.strike` rate halves, to 4 per schedule. The storm is seen bent through the sheet's glass edge. The sheet carries no glyph in version 1 | same |
| Warning sheet, leaves | By the X in 2 beats, the reverse of arriving. On iPhone the sheet also follows a downward drag one for one; let go past 30% of its height it leaves, otherwise it springs back in 1 beat | same |
| Warning sheet, reduced motion | Arrives and leaves by a 1-beat fade | same |
| Warning sheet, test | With the sheet open, the picture outside the sheet and its shadow equals the picture with the sheet closed at the same motion time (within 1 px). The sheet's arrival ends on a beat within one frame | same |
| Time bar, at rest | The knob's light swells on beat 1 of each bar. The track, dark blue for night turning amber for day | `kit/spec/MOTION.md`, 8.2 The map's parts (row Time bar) |
| Time bar, play | From NOW through the next 24 hours in 6 bars, 1 hour per beat, at constant speed; each hour label lights as the knob passes it, on the beat; it holds at the end for 2 beats and returns to NOW in 6 beats at a constant 4 hours per beat. One play is 8 bars | same |
| Time bar, film | Not played through: the cue sheet moves the knob for as many beats as the shot has, at no more than 4 hours per beat | same |
| Time bar, reduced | Play steps one hour per beat by cross-fade; the knob still moves | same |
| Time bar, test | During play the knob is on an hour label at each beat within one frame | `kit/spec/MOTION.md`, 8.2 The map's parts (Tests for the map) |
| Sky's hour | Never moves faster than 4 hours per beat, a starting number. Fallback: halved | `kit/spec/MOTION.md`, 9.5 Dragging the hours |

## 7. Data

The interface makes no value. It writes what `kit/spec/DATA.md` gives, in the forms `kit/spec/SCREENS.md` fixes.

| Item | What the kit says | Source |
|---|---|---|
| Copy | One copy table, `src/ui/copy`, with the canonical and the short form of each phrase. No em dashes and no exclamation points. United States units only: °F, mph, inHg, inches, miles | `AGENTS.md`, Conventions |
| The copy table | One spelling for each thing. The canonical form is used wherever it fits. The short form only in the places named. There is no third form. Small labels are stored as written and are always drawn in capitals | `kit/spec/SCREENS.md`, 6. The copy table |
| Rows for this unit's own parts | Row 1: "Now", "Map", "Places" (tab pill; Back pill "‹ Now", "‹ Map", "‹ Places"). Row 2: "Search a city". Row 3: "Cancel", "Add", "Added", "Edit", "Done". Row 4: "Wind", "Humidity", "Pressure", "Sun", "Moon". Row 5: "Rain", "Temperature", "Wind", "Cloud". Row 8: "NOW". Row 31: "RECENT", "Use my location" | same |
| Copy test | Test 40: the count of each string in the built app's copy file equals one | `kit/spec/SCREENS.md`, 7. Numbers that must agree |
| Units | One units module writes every number; no screen formats a number itself. Rows 40 to 53 give the written forms | `kit/spec/SCREENS.md`, 6. The copy table (Numbers and units) |
| Arithmetic | One module does every conversion and every rounding, once | `kit/spec/DATA.md`, 11.1 One module |
| Showcase word | The date line on Now ends " · Showcase" wherever `kind`, `time` or `data=showcase` is in force and the mode is not `capture` | `kit/spec/DATA.md`, 10.1 What it is, and where the app says so |
| Time bar steps | 25 steps. Step 0 is NOW. Step k is the whole hour nearest to the instant, plus k hours. At 7:42 PM step 0 holds the 8 PM fields, step 1 is 9 PM, step 24 is 8 PM the next day | `kit/spec/DATA.md`, 7.3 The time bar |
| Time bar labels | Every third hour on desktop and iPad (NOW, 11 PM, 2 AM and so on), every sixth on iPhone | same |
| Time bar zone | Hours on the bar are in the zone of the current place, with no zone letters. See section 11, O9 | same |
| Words and numbers on the 16 screens | Those of the showcase day: Denver, Thursday June 18, 2026, 7:42 PM MDT. In Live mode the same slots hold live values | `kit/spec/SCREENS.md`, 4. Every screen |
| Search results | One rule serves both modes; `kit/spec/DATA.md` holds the rule in full and the population file | `kit/spec/SCREENS.md`, Screen 15. Search |

## 8. Look and how it is made

| Item | What the kit says | Source |
|---|---|---|
| Stack | React, TypeScript, CSS Modules and Vite for the interface; three.js on WebGL2, driven directly, for the world | `AGENTS.md`, Conventions |
| A real page | The interface is a real page of type and controls laid over the one canvas | `kit/03-METHOD.md`, 15. The interface over the picture |
| Layouts from the frame | The app lives in one frame element. It reads that element's width and height (a resize observer when live; the stage's own numbers in `capture`), picks the layout by the tests of `kit/spec/SCREENS.md` section 2, and writes the layout's name and its scale on the frame element. Every style hangs on those two, and lengths inside the frame are in the frame's own units (CSS container units); nothing asks the browser window for its size | same |
| Panels | Section 4.1 of this sheet | same |
| Soft shade | Section 4.4 of this sheet | same |
| Type over the world | "the limits, the means and the test are in `kit/spec/SCREENS.md`, section 8 (Legibility over any sky), and this file adds no limit" | `kit/04-LOOK.md`, 5. Exposure, tone and colour |
| On the app clock | All interface animations used in film shots run on the app clock, not browser timers, with fonts loaded before capture | `kit/03-METHOD.md`, The interface (games, interactive 3D, apps and sites) |
| In the film | The recorder's picture mode is `window` and the app's interface is in the frame. The close-up shots where "the interface is gone" are drawn by the app with its interface faded out by state, on the app clock | same |
| Named fallback | Plain unstyled accessible controls in the same layout with the same labels | same |
| Seeking | The interface's state is a pure function of the starting state and the list of touches up to that moment, and every interface animation is a formula of the time since the touch that started it | `kit/03-METHOD.md`, 17. The film machinery |
| Small icons | Drawn by the same canvas at places the interface gives it each frame: a list of icon boxes, each with its rectangle, its code and its state | `kit/03-METHOD.md`, 11. The small family |
| Never given up at any level | The contrast of the type; any word or number | `kit/04-LOOK.md`, 10. The ladder |
| Folders | `src/ui/  src/app/  interface, state, routes, copy (build team)` | `kit/05-ARCHITECTURE.md`, Folders |

## 9. Rules that bind it, and its settled points

| Rule | What the kit says | Source |
|---|---|---|
| Determinism | Nothing that reaches a pixel uses `Math.random`, `Date.now` or `performance.now` | `kit/agents/RULES.md`, What binds your work |
| Numbers | A number the kit names by a config key is read from `config/showcase.json`. A number a kit file gives with no key is a named setting in the unit's folder, never a bare number in a formula | `kit/agents/RULES.md`, What binds your work; `AGENTS.md`, Memory |
| Starting numbers | One marked a starting number, or "(start)", may be tuned, each change logged in the sheet with the measurement behind it. Any other is as fixed as the words around it | `AGENTS.md`, Memory |
| No maker's name | Nothing a visitor can see or follow names Perplexity or says an AI agent built it | `AGENTS.md`, What you are making |
| Text on the picture | The interface's own words and numbers, set in type by the browser over the 3D picture. Nothing else: no title card, no caption, no logo, no label burned into a frame | `AGENTS.md`, Conventions |
| Fixed | The 16 screens, their three layouts, their words and their numbers | `AGENTS.md`, What you are making |
| On a settled point | The kit beats the picture | same |

Settled points. Row n of `kit/spec/SCREENS.md`, 12. What the pictures get wrong or leave out, is SPn; the whole list, SP1 to SP35, is in `kit/06-ASSETS.md`, Settled differences, and in the config under `settled`. The words below are the config's `says`, for the points about words, type, panels and controls (`config/showcase.json`, settled).

| Id | Says |
|---|---|
| SP3 | Stays so: the phone Now has no sentence. |
| SP6 | Results are in order of population. |
| SP8 | The first column is "NOW" and equals the reading. |
| SP9 | One canonical form and one short form, each in named places. |
| SP10 | Not built: the unit list has no hPa. |
| SP11 | Correct by the collision rule (R24); they return when there is room. |
| SP12 | The sheet scrolls through all seven parts. |
| SP13 | The device draws them; the app draws them only with chrome=1. |
| SP14 | The four readings are one control. |
| SP15 | Notes follow one rule at every size. |
| SP16 | Both stand: the label names the next sun event, the page keeps its name. |
| SP20 | Laws M1 to M11 of kit/spec/MOTION.md; sections 4 and 9 of kit/spec/SCREENS.md. |
| SP21 | Built from kit/spec/SCREENS.md and proven by its tests. There is no picture to compare with. |
| SP22 | The showcase day is written by hand; on Now's date line it carries the word Showcase, except in `capture` frames. The film, the loop, every unit still and every unit clip are `capture` frames. |
| SP25 | Built from kit/spec/SCREENS.md (R51 and The Sources page). |

- `settledAll` in the config holds SP20 and SP27 (`config/showcase.json`, settledAll).
- The other points (SP1, SP2, SP4, SP5, SP7, SP17 to SP19, SP23, SP24, SP26 to SP35) are about data, objects and the camera and are read in `config/showcase.json`, settled.

## 10. Tests it must pass

| Test or check | What it asserts | Source |
|---|---|---|
| `layout-from-frame` | Each layout of `kit/spec/SCREENS.md` section 2 appears when only the frame element is resized and the window is not | `kit/03-METHOD.md`, 15. The interface over the picture |
| `layout-slide` | During a change no element jumps more than its per-frame travel allows and the rain's drop count does not change | same |
| `panel-register` | Each panel's glass and its type agree to 1 px at device scale 1 and 2 | same |
| `legible` | The test of `kit/spec/SCREENS.md` section 8, run as that section writes it | same |
| `no-browser-time` | No element has a running browser transition or animation the app clock did not set | same |
| `fonts-first` | `window.drawn.ready` is false until every font the frames use is loaded | `kit/03-METHOD.md`, The interface (games, interactive 3D, apps and sites) |
| `no-debug-pixels` | In `capture` none of the named debug elements exists in the page | same |
| `reads-aloud` | Every control has a name a screen reader can speak and can be reached by keyboard in the order of `kit/spec/SCREENS.md` | same |
| `no-debug-pixels`, `fonts-first`, when | Before any judged still, clip or film frame is drawn | `kit/07-QUALITY-BAR.md`, Machine checks |
| Every line of `kit/spec/SCREENS.md` that starts "Test:" | Sections 2 to 11; the ones for this unit's parts are copied in sections 3 to 5 of this sheet | `kit/07-QUALITY-BAR.md`, Measures (row Numbers that agree) |
| Hover and pressed | With the state set by script, the object's rise and brightening are present on the frame half a beat later, and its `hover` phase is unchanged after release | `kit/spec/MOTION.md`, 9.6 Hover and pressed |
| M4 | Every event and every move starts within one frame of a beat | `kit/spec/MOTION.md`, 11.1 One test per law |
| M10 | With reduced motion asked for: over every move, the camera and every panel hold their place and the change is a fade of 1 beat | same |
| M11 | Across every move of section 9, run from every screen and at every size: the cut check of 11.2 passes; motion time has no step; the number of falling drops or flakes in the air never reaches 0 unless both ends of the move have none; no object appears or vanishes in a single frame | same |
| The cut check | No frame differs from the frame before by more than 10% of full brightness over more than 25% of the picture, except the first frame of the app | `kit/spec/MOTION.md`, 11.2 Checks for the named faults |
| Reseed flicker | The set of drops in the air one frame after any move, drag or resize is the same set, one frame older | same |
| `comfort` | With reduced motion asked for, every move of section 9 is a 1-beat fade (M10) | `kit/spec/MOTION.md`, 12.15 Tests |
| Measures | Legibility: type under 4.5 to 1 against the bright end of the ground. Numbers that agree: a control too small to touch; an order of focus that is not the order of the screen. Reach: a control with no spoken name or no keyboard path | `kit/07-QUALITY-BAR.md`, Measures |
| R1 Match | Runs on `interface` | `kit/07-QUALITY-BAR.md`, R1 · Match |
| R8 Interface | Runs on `interface` and on every unit that carries type or a control, on the three layouts. Type over live weather: every line readable at phone size in every kind, at once and without hunting; no hard box, flat black panel or grey bar behind type; no line cut, overlapping or touching a sculpture. The ring; the tab pill; the map's controls (the four layer names, the time bar, the legend and the city chips); hover, pressed and focus; whether someone can use it without help | `kit/07-QUALITY-BAR.md`, R8 · Interface |
| R8, whose fault | Build work outside the quality clock, except where the cause is the scene behind the type (then the quality team owns the fix) | same |
| R8, use without help | A fresh critic that can drive a browser is handed the working address and nothing else; if none can be had, a recording, made in `capture`, of a scripted walk from Now to every screen and back on each layout | same |
| Added fault kind | "Type that cannot be read over the weather" | `kit/07-QUALITY-BAR.md`, What to do with a critic's issues |
| P1 | Cold open on the three reference frames and at 1920 by 1080 px; the opening is as R47; no frame is blank and none holds a spinner | `kit/09-QA-GAUNTLET.md`, The product (games, interactive 3D, apps and sites), P1 |
| P3 | Every address opened directly and then reloaded; 14 routes | `kit/09-QA-GAUNTLET.md`, The product (games, interactive 3D, apps and sites), P3 |
| P4 | The 16 screens on the three layouts: every word and number; nothing but scene crosses a margin except the foot line of Places (R51); 48 captures | `kit/09-QA-GAUNTLET.md`, The product (games, interactive 3D, apps and sites), P4 |
| P7 | Search to a new place: typing, the list, the keys and the clear button | `kit/09-QA-GAUNTLET.md`, The product (games, interactive 3D, apps and sites), P7 |
| P9 | The Map: four layers, pan, zoom, the time bar; play runs as R27 | `kit/09-QA-GAUNTLET.md`, The product (games, interactive 3D, apps and sites), P9 |
| P10 | Storm, and the Warning sheet scrolled to its end | `kit/09-QA-GAUNTLET.md`, The product (games, interactive 3D, apps and sites), P10 |
| P11 | The eleven states forced by `state=` at the three sizes; 33 captures | `kit/09-QA-GAUNTLET.md`, The product (games, interactive 3D, apps and sites), P11 |
| P13 | Keyboard alone: every screen and the Sources page is reached and left; the focus ring is in the frame and unobscured at every stop | `kit/09-QA-GAUNTLET.md`, The product (games, interactive 3D, apps and sites), P13 |
| P14 | Names read aloud: a check of the tree, not of a screen reader's voice | `kit/09-QA-GAUNTLET.md`, The product (games, interactive 3D, apps and sites), P14 |
| P15 | Reduced motion: the `comfort` test is green; every move is a 1-beat fade; the Map does not play by itself | `kit/09-QA-GAUNTLET.md`, The product (games, interactive 3D, apps and sites), P15 |
| P16 | Pointer against finger | `kit/09-QA-GAUNTLET.md`, The product (games, interactive 3D, apps and sites), P16 |
| P17 | The installed app and its opening: the manifest gives the icon in its four sizes and the name `app.shortName`; the first launch, a later launch and a return within 30 minutes | `kit/09-QA-GAUNTLET.md`, The product (games, interactive 3D, apps and sites), P17 |
| P20 | The review menu: opens only with `review=1`, sets its nine things, and is in no capture frame | `kit/09-QA-GAUNTLET.md`, The product (games, interactive 3D, apps and sites), P20 |
| P22 | No maker's name | `kit/09-QA-GAUNTLET.md`, The product (games, interactive 3D, apps and sites), P22 |
| V6 | Legibility over the weather: the contrast test is green for the 25 kinds on the three layouts, with the interface on | `kit/09-QA-GAUNTLET.md`, The picture, V6 |

## 11. Open or in conflict

Each point names both places and is not settled here. Which file wins where two differ is in `kit/00-README.md`, Which file wins.

| No. | The point | The places |
|---|---|---|
| O1 | The clip's length in seconds is not given as one figure. "A tab change" may be a tab of the tab pill (Now to Map is a row of 9.4 with a camera move, and "1 bar between screens") or a tab of the bottom row ("Instrument to instrument (tabs)", 2 beats); 9.3 gives "2 beats for tabs, sheets and lists". "A size change" names no two sizes; live it "follows the window's edge every frame, with a 2-beat re-flow", and how long the edge takes is not given. A live move is also "lengthened by up to 1 beat so that it ends on a beat". The owner writes the figure in this sheet | `kit/02-SUBJECT.md`, The units; `kit/spec/MOTION.md`, 9.2, 9.3 and 9.4 |
| O2 | The four stills leave things unnamed: which control is hovered on Desktop Now; which iPad screen (the ring is on Now only); which iPhone screen and which word of the tab pill is pressed; which layout and which text the close-up shows. Which approved key each is handed beside is not written; `lookTargets` is empty | `config/showcase.json`, units (id `interface`); `kit/07-QUALITY-BAR.md`, Judged stills and frames |
| O3 | Still 4 is "`fog` at noon". The `fog` set's test hour is June 18, 2026, 1:00 PM MDT (`kinds.fog.testTime` reads `2026-06-18T19:00:00Z`), and a still is drawn "at the kind's test hour". The review menu's preset is "noon 12:00" | `kit/02-SUBJECT.md`, The units; `kit/spec/DATA.md`, 10.10 The 25 kinds; `kit/07-QUALITY-BAR.md`, Judged stills and frames; `kit/spec/SCREENS.md`, 10. The review menu |
| O4 | Close-up framing. The framing check asks that "the sculpture fills between `framing.closeup.minFill` and `framing.closeup.maxFill` of the frame's height"; this unit's close-up is of type, and no fill, box or camera is given for it | `kit/02-SUBJECT.md`, Framing checks; `config/showcase.json`, units (id `interface`) |
| O5 | Glass of a panel: no tint, blur width, rim width, shadow or corner radius is given as a figure to build to. The kit gives only MEASURED fills on `desktop-01` ("about") and says the interface hands the canvas each panel's "corner radius" | `kit/04-LOOK.md`, 5. Exposure, tone and colour; `kit/03-METHOD.md`, 15. The interface over the picture |
| O6 | Sizes the kit does not give: the tab pill's width on any layout and the gap between its inner pills (one MEASURED span on iPhone 16, x 81 to 312); the Back pill's width and padding; the size of the play button, the ticks and the knob of the time bar; the size of the Warning sheet's close button; the height of the review menu | `kit/spec/SCREENS.md`, 3, The tab pill and Back; The Map (screens 9 to 12), The time bar; Screen 14. Warning; 10. The review menu |
| O7 | Type roles not named: the Back pill's word, "Search a city" and the typed text, "Cancel", the time bar's labels, the Search rows, the review menu. The role table names "row word" for the tab pill, bottom row and layer row only | `kit/spec/SCREENS.md`, 8, Type; 3, Back and The search field |
| O8 | Which unit owns three panels. The register lists "the chips, the time bar" under `map`, "the warning sheet over it" under `storm`, and "Glass panels, type, the tab pill, the time bar, the review menu" under `interface`; the unit's row covers glass panels and the time bar. The register's `interface` row does not name the Back pill, the search field, hover, pressed and focus, or the installed app | `kit/03-METHOD.md`, The parts register and fallback chain; `kit/02-SUBJECT.md`, The units |
| O9 | The time bar's zone: "in the time zone of the place in view" (R26) against "in the zone of the current place". The two terms are used apart in the Addresses table (`place`: "the place in view"; absent: "the current place") | `kit/spec/SCREENS.md`, The Map (screens 9 to 12), The time bar; `kit/spec/DATA.md`, 7.3 The time bar |
| O10 | The iPhone Warning sheet's drag to close: "dragging it down past top 500 closes it" (it rests at top 371) against "let go past 30% of its height it leaves" | `kit/spec/SCREENS.md`, Screen 14. Warning (R30); `kit/spec/MOTION.md`, 8.4 The Storm page: the warning sheet |
| O11 | Hover and pressed are given twice in different terms: a control "brightens its type to full white" and "dims to 80%"; a medium object "rises 3%", its "rim brightens 15% (start)", "sinks 2%" with a ring of light. What a glass panel (the tab pill, a chip label, the time bar's knob) does is said by neither; "Small things brighten only" | `kit/spec/SCREENS.md`, 4. Every screen; `kit/spec/MOTION.md`, 9.6 Hover and pressed |
| O12 | Names read aloud: the table has no row for the tab pill, the Back pill, "Cancel", the clear button, "Add", "Edit" or the close button of the Warning sheet, while its test asks for "no control without a name" | `kit/spec/SCREENS.md`, 9, Names read aloud |
| O13 | The unit's folder. The config gives `src/scenes/interface/`; the folder list gives `src/ui/` and `src/app/` for "interface, state, routes, copy" and `src/scenes/<unit>/` for "staging, cameras, timing". Which of this unit's named settings live in which is not said | `config/showcase.json`, units (id `interface`); `kit/05-ARCHITECTURE.md`, Folders |
| O14 | The copy module's name: `src/ui/copy` against `src/ui/copy.ts` | `AGENTS.md`, Conventions; `kit/02-SUBJECT.md`, Layout and controls |
| O15 | Still 2 shows "keyboard focus on the ring", and the ring is a part of `rainbow` and not of `interface` | `config/showcase.json`, units (id `interface`); `kit/03-METHOD.md`, The parts register and fallback chain |
| O16 | UNKNOWN: whether real paths or `#/` stand (R07; Phase 0) | `kit/spec/SCREENS.md`, 3, Addresses |
| O17 | UNKNOWN: whether composition and the soft shade are enough in `blizzard`, `fog` and `snow` at noon on iPhone (Phase 3) | `kit/spec/SCREENS.md`, 8, Legibility over any sky |
| O18 | The deep blue of the icon's ground: "working ground colour #0b1f4a until `kit/04-LOOK.md` names the deep blue of the sky; that file wins". A search of `kit/04-LOOK.md` for "deep blue" and for "0b1f4a" finds no line that gives the colour as a value | `kit/spec/SCREENS.md`, 11. The installed app (R46); `kit/04-LOOK.md` |
| O19 | Every number marked "starting number" or "(start)" on this sheet is open until tuned: the 0.72 dim, the 15% rim, the 30% scroll, 4 hours per beat | `kit/spec/MOTION.md`, 11.3 What is still unknown |
