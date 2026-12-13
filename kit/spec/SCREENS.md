# Weather App: the screens

Written Dec 4, 2026 (Mountain Time). This is the only account of what every screen is, at every size, in every state.

## 1. How to use this file

- This file fixes the layout, the words, the numbers and what every tap does. It does not say how anything is drawn (`kit/03-METHOD.md`), how it moves (`kit/spec/MOTION.md`) or where a value comes from (`kit/spec/DATA.md`).
- The 48 approved pictures are in `references/approved/screens/`, in its folders `desktop`, `ipad` and `iphone` (16 files each, for example `references/approved/screens/desktop/Weather App - Desktop 01 Now - 2816x1584.png`). In this file they are called Desktop 1 to Desktop 16, iPad 1 to iPad 16 and iPhone 1 to iPhone 16, in the order of section 4.
- The pictures win on look. This file wins on words, numbers and behaviour. The planner's settled rulings on the screens are already written into it.
- The pictures are still plates with type over them. The app is live 3D with a live interface over it. Where a picture and this file differ, section 12 names the difference and this file stands.
- Approval of the pictures, in Brandon's words, Dec 4, 2026, 4:23 PM MT: "Everything here looks great! You've done a wonderful job. Now what you do is make the plan and I need you to provide me a starting document to hand to the chat so that they can start working from beginning to end."
- Every choice in this file that is not a quoted line of his is a Planner's ruling, Dec 4, 2026. The choices made here for the first time carry a number, R01 to R51, so they can be found and changed.
- Labels: MEASURED means checked, with the way it was checked. STATED means a source says it, with its address. UNKNOWN means it needs a measurement in the build, with the phase that takes it. Plain lines of the specification carry no label.
- All positions and sizes are in CSS px of the reference frame of that size (section 2), measured from the top left of the frame, unless a line says otherwise. "px" always means CSS px.
- Value names in `code type` (for example `now.temp`) are the names this file uses for the values that fill the words. `kit/spec/DATA.md` gives the source of each.
- Words in "double quotes" are the exact characters on screen. Capitals are part of the string.
- Each requirement that can be tested ends with a line starting "Test:".

## 2. The three sizes

### The frame

- The frame is the rectangle the app draws itself in. For a visitor it is the whole window. In the film and under the review menu it can be any rectangle inside the window, and its size can change smoothly while the app runs.
- The app lays itself out from the width W and height H of its own frame, never from the browser window or the device name. Test: a frame of 393 x 852 px inside a 2000 px window draws the iPhone layout.
- The frame also carries four insets (top, right, bottom, left), the parts a device covers. For a visitor they come from the device. Under the review menu they come from the size preset.

### The three reference frames

| Size | Frame, CSS px | Device pixel ratio | Picture, px | Margin | Insets used in the pictures |
|---|---|---|---|---|---|
| Desktop | 1408 x 792 | 2 | 2816 x 1584 | 50 px | none |
| iPad | 1194 x 834 (landscape) | 2 | 2388 x 1668 | 44 px | none |
| iPhone | 393 x 852 (portrait) | 3 | 1179 x 2556 | 20 px | top 54 px (status bar), bottom 22 px under the tab pill |

- MEASURED: the three picture sizes, read from the pixel size of the 48 files; the three frame sizes, read from the pages the pictures were taken from; ratio = picture width divided by frame width.
- The margin is the clear distance from a frame edge to the nearest type or control.
- On iPhone the status bar (clock at left 34, top 17, 16.5 px; signal, wifi and battery signs at the right) and the home bar (134 x 5 px, 8 px above the bottom edge) belong to the device, not to the app. R01: the app never draws them for a visitor. Under the review menu, `chrome=1` draws them so that film frames match the pictures; the clock then shows world time without AM or PM ("7:42").
- R02: things placed at the top sit at the larger of the margin and (top inset + 6 px). On iPhone that gives y 60 with a 54 px inset. The tab pill on iPhone keeps its bottom edge 22 px above the frame's bottom edge on every phone. Reason: 22 px clears the home bar and matches iPhone 1.

### Which layout a frame gets

R03. Five layouts. The first test that passes, top to bottom, wins.

| Order | Test on the frame | Layout | Scale s |
|---|---|---|---|
| 1 | W at least 1300 px and H at least 634 px | Desktop | min(W / 1408, H / 792) |
| 2 | W at least 931 px and H at least 651 px | iPad | min(W / 1194, H / 834) |
| 3 | H at least 640 px, W at least 320 px, and either W under 931 px or H at least W | iPhone | min(W / 393, H / 852), held between 1.00 and 1.60 |
| 4 | W at least 560 px and H at least 320 px | Short | 1 |
| 5 | anything smaller | Glance | 1 |

- Desktop and iPad scale as one piece: every position and size in this file is multiplied by s. The floors (s at least 0.80 on Desktop, 0.78 on iPad) follow from the tests above and keep the smallest type at 9.4 px or more.
- Where the frame is wider or taller than the scaled reference, the extra room goes to the scene. Each block stays fixed to the corner or edge it is nearest in the reference: left blocks to the left margin, right blocks to the right margin, top rows to the top, bottom rows to the bottom, the tab pill to the top centre. The 3D objects stay centred in the room left between the blocks.
- Very wide monitor: the interface never spreads wider than 2.4 times the frame height. Past that it stays centred and the sky and water run on to the frame edges. Test: at 3440 x 1440 px the left block sits at x 50 s and at 5120 x 1440 px it sits at x 832 + 50 s.
- iPhone layout on a wide frame (an iPad held upright, a narrow window): the interface is a centred column no wider than 0.62 times the frame height; the scene fills the rest. iPad upright (834 x 1194 px) gets the iPhone layout at s 1.40.
- iPhone layout on a short phone: type and controls never go under their reference size. The frame is cut into bands from the top: top inset; 6 px; controls 44 px; 16 px; hero 154 px; 10 px; ring band; 10 px; week 126 px; 10 px; tab pill 44 px; 22 px. The ring band takes what is left and the ring radius is r = (ring band height - 116 px) / 2, at most 120 s. If r would be under 80 px these steps are taken in order, stopping when r reaches 80 px: the hero numeral drops from 112 px to 88 px (hero band 130 px); the 16 px and 10 px gaps close to 8 px; the week row loses its platform icons (week band 60 px). MEASURED by arithmetic on the bands: 393 x 852 px gives a ring band 356 px tall (y 284 to 640) and r 120 px, the ring of iPhone 1, whose centre line runs from 52 px under the top of the band to 64 px over its foot (the 116 px); 375 x 667 px with a 20 px top inset gives a band 309 px tall and r 96 px after all three steps; 360 x 640 px with a 24 px top inset gives a band 278 px tall and r 81 px.
- Short layout (a phone on its side, a wide low window): two columns. The text of the screen sits in a left column 300 px wide at the iPhone type sizes; the screen's 3D object fills the rest; the tab pill sits top centre and the search button top right, both 12 px from the top. Per screen: Now keeps the hero block and the four readings in the left column, sets six hours in one row under the tab pill (label, 24 px icon, temperature) and the seven days in one row along the foot (day, high, low), with the showcase between them and no hour ring; Tonight, This week, Storm and the reading pages keep their text block left and their object right, with the bottom row and facts along the foot; Map uses the iPhone arrangement with the time bar no wider than 353 px; Warning uses the iPad panel; Search uses the iPhone screen; Places shows one row of cells that pages sideways. The Short layout has no reference picture and is not a scored unit. It must pass the tests of sections 8 and 9.
- Glance layout (smaller than any phone): the showcase, the temperature and the condition, nothing else, no controls.
- Fallback for R03: if the Short layout has not passed its tests by the end of the phase that builds the `interface` unit, frames that would get it get the Glance layout plus the tab pill.
- Smallest frame with the full app: 360 x 640 px (iPhone layout). Test: at 360 x 640, 375 x 667, 393 x 852, 430 x 932, 834 x 1194, 1024 x 768, 1194 x 834, 1366 x 650, 1408 x 792, 1920 x 1080, 2560 x 1440 and 3440 x 1440 px no two text blocks overlap, nothing is cut by the frame and every control is at least 44 x 44 px.

### Changing size

- R04: a boundary between two layouts has 24 px of give. A frame resting on a boundary keeps the layout it had until it is 24 px past it. Test: at H 792 px, sweeping W from 1260 to 1340 px and back changes layout once each way, at 1324 px going up and 1276 px coming down.
- The app slides between layouts instead of jumping (law M11 of `kit/spec/MOTION.md`). R05: each of these keeps one identity across the layouts and travels to its new place: the tab pill, the search field, the Back pill, the place block, the hero block, each of the four readings, each hour, each day, each fact, the bottom row, the layer row, the time bar, the headline block, each chip, each cell. A part with no place in the new layout (the third line of a reading, the sentence on iPhone, hours 7 to 12 on Desktop) fades out in the first half of the move; a part that is new fades in during the second half. The move takes 2 beats when the app is used live; that stands. In the film's part `sizes` the length of each size step is the one `kit/spec/MOTION.md` 9.3 gives, and when each step happens is in `kit/spec/FILM.md` and `cut/cues.json` (cues `sizes:phone`, `sizes:ipad`, `sizes:desktop`). Type sizes change smoothly through the move. The hour ring arrives and leaves, and the plates of the platform row change size, as `kit/spec/MOTION.md` 12.3 and 12.12 say. Under reduced motion the change is a fade.
- While the frame itself is being resized frame by frame (the film's part `sizes`, which goes phone to tablet to desktop), the layout is chosen again on every frame and a move already in flight keeps going toward the newest target. Test: a recorded sweep from 393 x 852 to 1408 x 792 px over 8 beats, in two size steps as in the film's part `sizes` (iPhone to iPad at 1194 x 834 px, then iPad to Desktop), has no frame in which a text block jumps more than 40 px from the frame before.
- Browser zoom makes the frame smaller in CSS px, so the app steps down a layout instead of cutting anything off. Test: Desktop at 200% zoom (704 x 396 px) draws the Short layout.

## 3. The journey

### Every screen, how it is reached and left

The journey is the same on all three sizes unless a cell names a size.

| No. | Screen | Reached from | Leaves to | Back pill | Tab lit |
|---|---|---|---|---|---|
| 1 | Now | opening the app; the Now tab; choosing a place in Places, Search or on the Map; on iPad and iPhone, a sideways swipe on the Now of another saved place (R50) | Tonight, This week, Wind, Humidity, Pressure, Sun, Map, Places, Search, Storm (only when the place is under a warning); on iPad and iPhone, the Now of the next or the previous saved place by a sideways swipe (R50) | none | Now |
| 2 | Tonight | the hours on Now (the hours list on Desktop, the hour ring on iPad and iPhone) | Now | "‹ Now" | Now |
| 3 | This week | the week row on Now | Now | "‹ Now" | Now |
| 4 | Wind | the WIND reading on Now; the bottom row | Now; the other four reading pages | "‹ Now" | Now |
| 5 | Humidity | the HUMIDITY reading on Now; the bottom row | same | "‹ Now" | Now |
| 6 | Pressure | the PRESSURE reading on Now; the bottom row | same | "‹ Now" | Now |
| 7 | Sun | the SUNSET or SUNRISE reading on Now; the bottom row | same | "‹ Now" | Now |
| 8 | Moon | the bottom row only | same | "‹ Now" | Now |
| 9 | Map, rain | the Map tab; the Rain word in the layer row | the other layers; Storm; Now for a chosen city; Now, Places | none | Map |
| 10 | Map, temperature | the Temperature word in the layer row | same | none | Map |
| 11 | Map, wind | the Wind word in the layer row | same | none | Map |
| 12 | Map, cloud | the Cloud word in the layer row | same | none | Map |
| 13 | Storm | a storm cell or storm chip on the Map (on iPhone after panning to it or tapping a storm pointer); the headline on Places when a saved place is under a warning; the warning line on Now | Warning; Map | "‹ Map" | Map |
| 14 | Warning | the warning line on Storm | Storm (close); Map (Back pill) | "‹ Map" | Map |
| 15 | Search | the search field (Desktop, iPad); the round search button (iPhone); the "/" key | the screen underneath; Now for a chosen city | none; "Cancel" on iPhone | as underneath |
| 16 | Places | the Places tab; the Back pill of the Sources page | Now for a chosen place; Storm; Search; the Sources page | none | Places |
| none | Sources, a page of type and not a screen | the word "Sources" at the foot of Places | Places | "‹ Places" | Places |

### Addresses

R06. Every state a visitor or the film can reach has an address, and an address alone draws the same screen every time. A route names the screen; the query names the rest.

| Screen | Route | Query it reads |
|---|---|---|
| Now | `/` | `place` |
| Tonight | `/tonight` | `place` |
| This week | `/week` | `place` |
| Wind, Humidity, Pressure, Sun, Moon | `/wind`, `/humidity`, `/pressure`, `/sun`, `/moon` | `place` |
| Map | `/map` | `layer`, `place`, `view`, `step` |
| Storm | `/storm` | `storm` |
| Warning | `/warning` | `storm` |
| Search | `/search` | `q` |
| Places | `/places` | `page` |
| Sources, a page of type | `/sources` | none |

| Query | Values | Meaning | When absent |
|---|---|---|---|
| `place` | a place id as `kit/spec/DATA.md` defines it, written here as `denver-co` | the place in view: the place every screen describes | the current place; with location off, the place last in view; on a first open, Denver, Colorado |
| `layer` | `rain`, `temperature`, `wind`, `cloud` | the map layer | `rain` |
| `view` | `lat,lon,span` in degrees, two decimals | centre of the map view and its width | the opening view for the size (section 4, screen 9) |
| `step` | 0 to 24 | the hour step on the time bar; 0 is NOW | 0 |
| `storm` | a storm id as `kit/spec/DATA.md` defines it | which storm | the first storm in sort order |
| `q` | text | what is typed in the search field | empty |
| `page` | 1 upward | the page of cells on Places | 1 |
| `data` | `live`, `showcase` | Live mode or Showcase mode | `live`; `showcase` when `kind` or `time` is given or when `mode=capture` |
| `recorded` | the id of a recorded day: its instant in UTC written `YYYYMMDDTHHMMZ` (`kit/spec/DATA.md` 10.12) | plays that recorded day: real replies, played back with no outside call, at their own date and hour | none; an id with no folder is ignored and logged |
| `kind` | one of the 25 showcase keys | the weather kind shown on Now | as the data says |
| `time` | `HH:MM`, 24-hour, local to the place in view | world time | the real time in Live mode; in Showcase mode the instant of the set in view: `19:42` for the showcase day, and each weather kind's set has its own (`kit/spec/DATA.md` 10.10) |
| `size` | `desktop`, `ipad`, `iphone` or `WxH` in CSS px | the frame | the whole window |
| `chrome` | `1` | draw the iPhone status bar and home bar | not drawn |
| `state` | a state name from section 5 | force that state | the true state |
| `review` | `1` | show the review menu (section 10) | no menu |
| `mode` | `live`, `autopilot`, `capture`, `probe` | how the app runs (`kit/05-ARCHITECTURE.md`, Modes, owns it). It is not the data mode, which has its own name, `data` | `live` |
| `diag` | one view name of `kit/04-LOOK.md`, 9. Diagnostic views: `standins`, `ids`, `albedo`, `normals`, `depth`, `layer-sky`, `layer-water`, `layer-glass`, `layer-weather`, `behind`, `thickness`, `light`, `caustic`, `mirror`, `exposure`, `ground`, `motion`, `raw` | `diag=<name>` draws that diagnostic view of the look. Ignored unless the mode is `capture` | no view |

- `kind`, `time`, `size`, `chrome` and `state` work without `review=1`, so a film shot needs no menu. Any of `kind`, `time` or `data=showcase` puts the app in Showcase mode, and Showcase mode says so on screen (section 6, row 9) except in `mode=capture`. `recorded` works without `review=1` as well; a recorded day says so in its own words (section 6, rows 9 and 36), under the same rule.
- `/sources` is route 14 of the list above, counting each of the five reading pages as a route of its own. It draws the Sources page (section 4), which is a page of type; the count of 16 screens stands.
- R07: routes are real paths. Fallback: if the working host cannot send every path to the app, the same names are used after `#/`. UNKNOWN which: Phase 0 opens `/map` directly on the working host; if the app loads, paths stand; if not, the fallback stands.
- An address the app does not know draws Now. An address for a storm that no longer exists draws the Map centred where the storm was. Test: for each of the 16 screens and for the Sources page, loading its address on a fresh page draws the same picture as reaching it by taps (compared in `mode=capture` at the same frame number).

### The tab pill

- Three words: "Now", "Map", "Places". A glass pill 44 px tall; each word sits in a 36 px tall inner pill with 20 px of padding left and right; the lit one has a brighter inner pill and white type, weight 600.
- Desktop and iPad: top centre, top edge at the margin. iPhone: bottom centre, bottom edge 22 px above the frame's bottom edge.
- Tapping a word that is not lit opens that tab's root screen (Now, Map, Places). Tapping the lit word on a sub-screen returns to the root. Tapping the lit word on the root does nothing.
- The Map tab reopens the map where it was left: same layer, view and step, for as long as the app stays open.
- Which word is lit follows the table above. On Search it is the word of the screen underneath, dimmed with that screen.
- The pill is hidden only under the Warning sheet on iPhone and on the iPhone Search screen.

### Back

- A glass pill 44 px tall at the top left, at the margin: "‹ Now" or "‹ Map", and "‹ Places" on the Sources page.
- R08: Back goes up a fixed tree, not back through history, so the word on the pill is always true: Tonight, This week and the five reading pages go to Now; Storm and Warning go to the Map; the Sources page goes to Places. The browser's own Back button follows history as usual.
- The Escape key does what the topmost of these would do: close the Warning sheet, leave Search, or press the Back pill.
- There is no swipe-from-the-edge gesture of the app's own; the device's gesture is left alone.

### The search field

- Desktop and iPad: a glass field at the top right, 236 x 44 px at rest and 300 x 44 px on Now and when in use, with the `search` glyph at its left and the words "Search a city".
- iPhone: a round glass button 44 x 44 px at right 20, top 60, holding the `search` glyph and no words.
- Focusing the field or tapping the button opens Search (screen 15). The "/" key does the same on any screen.

### The bottom row of the reading pages

- Five words: "Wind", "Humidity", "Pressure", "Sun", "Moon", 15 px (13 px on iPhone), 24 px apart (22 px on iPhone). The lit word is white, weight 600, with a 2 px underline; the others are 74% white.
- Desktop: left edge at the margin, top 715. iPad: left edge at the margin, top 763. iPhone: centred, at y 742, above the tab pill.
- Tapping a word changes the reading page without leaving the row; the instrument changes as `kit/spec/MOTION.md` says and the text block changes with it.
- R09: on iPad and iPhone a sideways swipe on the instrument moves one page along the row. Left and Right arrow keys do the same when the row has focus.
- The app remembers the reading page last opened for as long as it stays open.

## 4. Every screen

Read this first; it holds for all 16 screens.

- A part called an object is 3D and lives in the scene: showcase, platform icons, hour ring, hour sculptures, ribbon, pillars, instrument, map, storm cells, storm sculpture, measuring rod, domes, platforms. `kit/spec/MOTION.md` uses the same names. Every other part is type or a glass panel in the page, above the scene. Where each object stands in the frame (its box, the horizon row, the row where it meets the water) is in `kit/spec/MOTION.md` section 12, The camera: 12.2 and 12.3 for Now, 12.6 for the other screens, 12.7 for the Map, 12.8 for Storm. This file gives such a figure only where type or a control is placed by it, and then it equals that file's.
- The small weather icons in lists (30 px on Desktop, 24 to 28 px elsewhere) and the glyphs beside labels are also 3D, drawn at the small scale of law M9. They are named by icon code (I01 to I39) or by glyph name, such as `search` or `pin`. The files to match are `references/approved/icons/free/Weather App - Free <name> - 512x512.png`: 60 files, 39 weather icons and 21 other glyphs, and the glyph name is the `<name>` of its file. The glyphs `wind` and `clear-night` use the weather files of those names. The platform icons are in `references/approved/icons/platform/`, `Weather App - Icon I01 Sunny - 2816x1584.png` to I39 (32 are `.png` and 7 are `.jpg`).
- The words and numbers given are those of the showcase day: Denver, Thursday June 18, 2026, 7:42 PM MDT. In Live mode the same slots hold live values.
- A value that is absent hides its slot and the slots after it close up. Nothing is made up and no dash or zero stands in.
- The tab pill, the search field and the Back pill are on every screen as section 3 says; they are not repeated below.
- Hover, pressed and focus looks come from the app's own state, never from the browser's hover rule, so a film frame can show them. On Desktop a control under the pointer brightens its type to full white; a pressed control dims to 80% for as long as it is held.
- R10: with a pointer (mouse or trackpad) only, dragging any large object (showcase, instrument, storm sculpture) turns the view by up to 15 degrees left or right and 8 degrees up or down, and it eases back on release. It changes no word and opens nothing. A finger never turns the view; R50 says what a finger does on Now. The Map is the one exception (screen 9).
- The mouse wheel and two-finger scroll do nothing except on the Map (zoom), in the Warning sheet, in the Search list and on the Sources page (scroll).

### Screen 1. Now

Purpose: where the app opens; the weather now in the place in view, the next hours, four readings and the week. Its lead object is the showcase.

| Region | Kind | Desktop 1 | iPad 1 | iPhone 1 |
|---|---|---|---|---|
| Place block | type | left 50, top 50: "Denver, Colorado" then "Thursday, June 18 · 7:42 PM" | left 44, top 44: same two lines | left 20, top 60: "Denver" then "Thursday, June 18" |
| Hero block | type | left 50, top 150: "64°" at 188 px; "Light rain"; "Feels like 62° · High 84° · Low 57°"; the note | left 44, top 136: the same, numeral 164 px | top 120: "64°" at 112 px; "Light rain"; "Feels like 62° · High 84° · Low 57°"; no note |
| Showcase | object, large | x 449 to 895, y 122 to 394, between the left and right blocks | x 452 to 739, y 246 to 426, seen through the opening of the hour ring | x 100 to 292, y 377 to 497, seen through the opening of the hour ring |
| Horizon | scene | y 492 | y 471 | y 498 |
| Hours | type and objects | the hours list: six rows, x 1058 to 1358, first row at y 160, rows 36 px apart | hour ring, a clock face: an upright circle of radius 183 px round (598, 370), in front of the showcase; twelve hour sculptures, twelve labels | hour ring, a clock face: an upright circle of radius 120 px round (195, 456), in front of the showcase; twelve hour sculptures, six labels |
| Readings | type, with glyphs on Desktop | two by two at x 1058 and 1208, y 394 and 460; each has a 30 px glyph, a label, a value and a third line | two by two in a block at left 914, top 139, width 236; label and value only | one column of four rows 23.5 px apart at right 20, top 119, width 140; label left, value right |
| Week | type and objects | seven platforms with platform icons along the foot, the platform row at y 643, each plate 132 px wide; day labels at y 700, high and low on one line at y 718; columns 163.9 px apart, first centre at x 212 | the same; platform row at y 715, plates 112 px wide; labels at y 755, columns 136 px apart | the same; platform row at y 698, plates 49 px wide; day at y 717, high at y 733, low at y 752; columns 53.6 px apart, first centre at x 40 |

Where the parts of the scene stand:

- `kit/spec/MOTION.md` section 12, The camera, owns the camera, the horizon row and the box of every object on every screen. The showcase's box, the horizon, the platform row and the ring in the table above are the figures of its 12.2 and 12.3, given here only because type and controls are placed by them; they are starting numbers and that file wins. MEASURED there on a pixel grid laid over Desktop 1, iPad 1 and iPhone 1, about 3 px either way. The camera on Now is always level; the horizon is put at its height by shifting the frame, never by tilting. The showcase is 0.60 m wide and its lowest point hangs 0.23 m over the resting water on every layout.
- The platform row is on all three layouts: at y 643, y 715 and y 698, with plates 132 px, 112 px and 49 px wide, 165 px, 137 px and 54 px apart (`kit/spec/MOTION.md` 12.2). A plate stands under each day's column of type. The columns of type are this file's and are read from the type itself: 163.9 px, 136 px and 53.6 px apart. The two agree within 2 px a column. Each day's type is centred on its own plate as drawn, so where the two figures part the type follows the plate.
- The hour ring (iPad and iPhone) is real glass in the scene and one rigid piece: an upright circle that faces the camera and stands in front of the showcase. The showcase is seen through its opening, and the showcase's rain lands beyond the ring. MEASURED Dec 4, 2026 (`kit/spec/MOTION.md` 12.3): on iPad 1 the ring's centre line reads x 418 to 777 and y 183.5 to 555.5, an oval 359 by 372 px; it is built as a true circle of radius 183 px round (598, 370). On iPhone 1 it reads x 77 to 314 and y 334 to 580 and is built as a true circle of radius 120 px round (195, 456). The tube is drawn about 12 px thick on iPad and 10 px on iPhone.
- The ring is a clock face. It never turns, and its hours keep their clock positions. The point of light labelled NOW is its hand (`kit/spec/MOTION.md` 7.1).
- The bow of `rainbow` and the halo of `cold` are the showcase's own. The far sky draws no rainbow on Now. The note "Rainbow in the eastern sky." is the fact about the real sky and stays word for word.

Words and values:

| Slot | Reads | Value names | Notes |
|---|---|---|---|
| Place | "Denver, Colorado" | `place.name`, `place.state` | iPhone shows `place.name` alone |
| Date line | "Thursday, June 18 · 7:42 PM" | `place.date`, `place.time` | iPhone shows the date alone. In Showcase mode outside `mode=capture` the line ends " · Showcase"; on a recorded day (`kit/spec/DATA.md` 10.12) it ends " · Recorded" in its place |
| Temperature | "64°" | `now.temp` | no unit letter anywhere in the app |
| Condition | "Light rain" | `now.condition` | the words for each weather kind are in section 6 |
| Feels line | "Feels like 62° · High 84° · Low 57°" | `now.feels`, `day[0].high`, `day[0].low` | |
| Note | "Sun breaking through." then "Rainbow in the eastern sky." | `now.note` | Desktop and iPad only; a bar 3 x 40 px stands at its left; the two lines are at most 330 px wide |
| Hours list, Desktop | "8 PM" I12 "40%" "62°"; "9 PM" I09 "61°"; "10 PM" I06 "60°"; "11 PM" I06 "59°"; "12 AM" I07 "59°"; "1 AM" I07 "58°" | `hour[k].label`, `hour[k].icon`, `hour[k].pop`, `hour[k].temp`, k 1 to 6 | a hairline under each row; one dot per row |
| Hours, iPad | "8 PM" "62°" "40%"; "9 PM" "61°"; "10 PM" "60°"; "11 PM" "59°"; "12 AM" "59°"; "1 AM" "58°"; "2 AM" "58°"; "3 AM" "57°"; "4 AM" "57°"; "5 AM" "57°"; "6 AM" "58°"; "7 AM" "61°" | the same, k 1 to 12 | the label sits outside its hour sculpture |
| Hours, iPhone | "8 PM" "62°" "40%"; "10 PM" "60°"; "12 AM" "59°"; "2 AM" "58°"; "4 AM" "57°"; "6 AM" "58°" | the same, k 1, 3, 5, 7, 9, 11 | all twelve hour sculptures stay; every second one is named |
| Now mark | "NOW" beside a point of light | none | iPad and iPhone only. The point of light is the ring's hand. The word is a control while the hours are turned (R50) |
| Wind | "WIND" / "W 9 mph" / "Gusts 17" | `wind.dir`, `wind.speed`, `wind.gust` | glyph `wind`; third line on Desktop only |
| Humidity | "HUMIDITY" / "71%" / "Dew point 54°" | `hum.value`, `hum.dew` | glyph `drop` |
| Pressure | "PRESSURE" / "29.92 in" / "Steady" | `pres.value`, `pres.trend` | glyph `gauge` |
| Sun | "SUNSET" / "8:30 PM" / "In 48 min" | `sun.next`, `sun.next_time`, `sun.until` | glyph `sunset`; see screen 7 for SUNRISE |
| Week | "TODAY" "84°" "57°"; "FRI" "86°" "58°"; "SAT" "88°" "60°"; "SUN" "91°" "62°"; "MON" "85°" "59°"; "TUE" "74°" "54°"; "WED" "79°" "55°" | `day[d].name`, `day[d].high`, `day[d].low`, d 0 to 6 | platform icons `day[d].icon`: I12, I01, I03, I01, I17, I12, I03, read from Desktop 1 at reduced size |

Rules:

- The hours start at the next whole hour after now. The hero holds the reading now; the hours hold the forecast. So "64°" now and "62°" at 8 PM do not clash.
- Chance of rain shows only on an hour whose icon is rain, showers, a storm or snow. It is light blue.
- The hours list on Desktop: label at x 1058, icon 30 px at x 1120, chance at x 1158, temperature right-aligned to x 1358. The dot of each row shows that hour's temperature against the six shown: the warmest at x 1289, the coolest at x 1218, the rest in proportion. The first dot is lit.
- Hour ring: the hour h sits at the clock position of h, 30 degrees per hour clockwise from the top (8 PM at eight o'clock). The ring does not turn. The NOW point sits at the clock position of the time now (7:42 lies between seven and eight o'clock) and travels round the ring with the clock, 30 degrees per hour. When it passes an hour sculpture that hour has passed: the sculpture leaves and the hour twelve hours later arrives in the same position, as `kit/spec/MOTION.md` 7.1 gives it. Label type is 14 px on iPad and 10 px on iPhone. The last three hours step back to 0.85, 0.70 and 0.55 opacity, only where the ground behind is dark enough to keep 4.5 to 1.
- An hour sculpture shows a sun only if sunrise is at or before that hour and sunset is after it. With sunrise at 5:32 AM, 5 AM is still a night sculpture and 6 AM is a sun.
- The day label "TODAY" and the first hour are full white; the rest are 85% white.
- R11: the note and its bar show only when `now.note` exists. The bar takes its colour from the weather kind (the spectrum for `rainbow`, as on Desktop 1).
- R12: when the place in view is inside a warning, the note's slot holds the warning instead: a violet bar, "Severe Thunderstorm Warning", then "Until 11:00 PM EDT". On iPhone it is one label line under the feels line: a violet dot and "SEVERE THUNDERSTORM WARNING". It is a control and opens Storm.
- R13: when the place in view is neither the current place nor saved, a glass pill "Add" (28 px tall, 44 px touch height) follows the place name, 12 px to its right. Tapping it saves the place; the pill reads "Added" for 2 beats and leaves.
- R50, Planner's ruling, Dec 4, 2026: with a finger, on the iPad and iPhone layouts of Now, a sideways swipe that starts outside the ring's band goes to another saved place: a swipe to the left to the next one, a swipe to the right to the previous one, in the order of R33, by the place-to-place move of `kit/spec/MOTION.md` 9.3 (1 bar). A drag that starts inside the ring's band, by finger or by pointer, turns the hours (`kit/spec/MOTION.md` 9.5): it carries the point of light round the ring, the ring itself stays still, the time shown follows the drag, and the sky follows no faster than 4 hours per beat (MOTION 9.5). A tap on the ring still opens Tonight. Reason: a finger on Now has two things to do, go to another saved place and turn the hours (the film's part `hand` turns them, cue `hand:turn`), and one finger in one spot cannot mean both. Fallback: none needed; the Places tab reaches the same places and Tonight holds the same hours.
- The ring's band is every point within 22 px of the ring's centre line, so it is 44 px wide: the ring's drawn tube (about 12 px on iPad, 10 px on iPhone) widened to the 44 px touch rule of section 9. On iPad it runs from 161 px to 205 px from the ring's centre; on iPhone from 98 px to 142 px. It stays 44 px wide at every scale and on a short phone, measured from the centre line as drawn. The box of each hour sculpture counts as part of the band.
- Turning the hours, what it is. The time shown is the clock position of the point of light. It runs from the time now forward to the last hour the ring carries, never into the past and never beyond that hour. On letting go the point settles on the nearest whole hour, or on the time now when that is nearer.
- Turning the hours, what changes on Now while the time shown is not the time now: the numeral is that hour's temperature (`hour[k].temp`); the condition is that hour's words as `kit/spec/DATA.md` 4.8 gives them, from the hour's forecast code and strength by the one table of `kit/spec/DATA.md` 4.3 and the Words column of its 4.5, and not the Showcase word of the kind (on the showcase day 8 PM reads "Rain" while its kind is `rainbow`; the twelve hours are listed in `kit/spec/DATA.md` 10.5); the showcase, the sky and the water are that hour's (`kit/spec/MOTION.md` 9.5); the date line gives the hour shown wherever it gives a time ("Thursday, June 18 · 11:00 PM" on iPad; the iPhone line carries no time and changes only after midnight). On the showcase day, turned to 11 PM, the numeral reads "59°".
- Turning the hours, what does not change: the feels line and the note are not shown, their room stays empty and nothing shifts; the readings and the week stay as they are; the word NOW stays at the clock position of the time now while the point of light stands at the hour shown; the ring, its twelve hour sculptures and their labels stay.
- The way back to now, three ways: a tap on the word NOW; a change of place or of screen; or `motion.hourHoldBars` bars after the last touch (8, a starting number). The return is the hour-to-hour move of `kit/spec/MOTION.md` 9.3; under reduced motion it is a 1-beat fade. Reason, from the ruling: a visitor who walks away must not come back to a night that is not there.
- The word NOW, while the hours are turned, is a control with a target of 44 x 44 px centred on the word. Inside that target a tap returns to now and does not open Tonight. Planner's ruling, Dec 4, 2026. Reason: the word lies inside the ring's band, and one tap cannot mean both. Fallback: none needed. While the time shown is the time now the word is not a control of its own and belongs to the ring.
- The hour shown is not in the address: no query names it, and a reload shows now. In Showcase mode the query `time` still sets the time now, as the Addresses table says.
- Desktop Now has no ring and no way to turn the hours. Its hours are the hours list, which opens Tonight.
- Test: on iPad 1 and iPhone 1 in Showcase mode, a scripted drag along the ring's centre line from the point of light to the 11 PM position, then letting go, leaves the numeral at "59°", the feels line and the note not shown, the readings and the week unchanged, the word NOW where it was and the address unchanged. A drag back past the word NOW leaves the time shown at now. Then each way back is tried: a tap on the word NOW; a swipe to Nampa; and no touch for `motion.hourHoldBars` bars. After each the numeral reads `now.temp` and the feels line is shown again. A reload with the hours turned shows now.
- The showcase follows the finger during the swipe (`kit/spec/MOTION.md` 9.3). On letting go, a travel of 24 px or more that is more sideways than up or down goes to the place; less springs back. 24 px is a starting number. The list does not wrap: at the first and at the last saved place the showcase springs back. When the place in view is not a saved place, a swipe either way goes to the first saved place. On a layout with no ring (Short, or Desktop on a touch screen) the swipe may start anywhere that is not a control.
- Test: on iPhone 1 and iPad 1 in Showcase mode, a scripted touch drag of 120 px to the left that starts at the ring's centre, and one that starts outside the ring, each change `place` from Denver to Nampa within 1 bar. The same touch drag started on the ring's centre line leaves `place` as it was and changes the time shown. With a mouse, the drag from the ring's centre turns the view and changes no word (R10), and the drag on the ring's centre line changes the time shown. No touch drag turns the view.

Taps and keys:

- The hours, as one control (the whole hours list, or the whole ring with its labels): opens Tonight.
- The week row, as one control per day: every day opens This week.
- Each reading on Desktop and iPad: opens its page (Wind, Humidity, Pressure, Sun).
- R14: on iPhone the four readings are one control, 140 x 94 px, that opens the reading page last opened (Wind the first time). Reason: four rows 23.5 px tall cannot each be a 44 px target.
- The hour ring's band, by a drag: turns the hours (R50). By a tap it opens Tonight, as above.
- The word NOW, while the hours are turned: returns to now (R50).
- A sideways swipe of a finger outside the ring's band, on iPad and iPhone: the next or the previous saved place (R50).
- The showcase is not a control. With a pointer (mouse or trackpad) it can be dragged to turn the view (R10). A finger does not turn it.

What changes with the weather kind and the time of day: the showcase (one of 25), the sky and the water, the condition words, the note, every icon and hour sculpture, and SUNSET or SUNRISE. The layout and the type colour never change. Test: for each of the 25 kinds, the condition on Now equals the words for that kind in section 6.

### Screen 2. Tonight

Purpose: the next hours in the place in view as one line of temperature, from now to 15 hours ahead. Its lead object is the ribbon.

| Region | Kind | Desktop 2 | iPad 2 | iPhone 2 |
|---|---|---|---|---|
| Title block | type | left 50, top 124 | left 44, top 118 | left 20, top 120 |
| Ribbon | object, large | runs the width of the frame, low in the night, rising to the right; its box is in `kit/spec/MOTION.md` 12.6 | same | same |
| Hour sculptures | objects, medium | ride on the ribbon, one per labelled point | same | same |
| Labelled points | type | nine, each 72 px wide, the label 16 px above the value, each set just above the ribbon at its own point | nine, the same | five, each 56 px wide |

| Slot | Reads | Value names |
|---|---|---|
| Title | "Tonight" | none; see R15 |
| Place | "Denver, Colorado" | `place.name`, `place.state` |
| Sentence | "Rain ends by 10 PM. Clear overnight." then "A sunny morning." | `tonight.summary` |
| Points, Desktop and iPad | "NOW" "64°"; "9 PM" "61°"; "11 PM" "59°"; "1 AM" "58°"; "3 AM" "57°"; "5 AM" "57°"; "7 AM" "61°"; "9 AM" "68°"; "11 AM" "74°" | `now.temp`, then `hour[k].temp` |
| Points, iPhone | "NOW" "64°"; "12 AM" "59°"; "3 AM" "57°"; "6 AM" "58°"; "9 AM" "68°" | the same |

- NOW stands in for the nearest whole hour, h0 (8 PM at 7:42 PM). Desktop and iPad then label h0 + 1, + 3, + 5, + 7, + 9, + 11, + 13 and + 15 hours. iPhone labels h0 + 4, + 7, + 10 and + 13 hours.
- Along the ribbon, distance from the left is time and height is temperature. Test: for any two labelled points, the warmer one is not lower on the screen.
- R15: the title reads "Tonight" when h0 is from 4 PM to 3 AM and "Today" when h0 is from 4 AM to 3 PM. The screen keeps the name Tonight in this file and in its address.
- R16: moving the pointer along the ribbon, or dragging a finger along it, shows one travelling label above the ribbon with the hour and its temperature, snapping to whole hours ("2 AM" over "58°"), and the chance of rain under it on a rain, showers, storm or snow hour. It leaves 2 beats after the pointer does. Fallback: if it is not built, the points stay as they are and nothing responds.
- The labelled points are not controls. The only ways out are the Back pill, the tab pill and the search field.
- What changes: the title word, the sentence, the shape of the ribbon, the sculptures, and a warm glow that stands on the ribbon at the time of sunrise. Chance of rain appears only in the travelling label.

### Screen 3. This week

Purpose: seven days in the place in view, with highs, lows and chance of rain. Its lead object is the row of pillars.

| Region | Kind | Desktop 3 | iPad 3 | iPhone 3 |
|---|---|---|---|---|
| Title block | type | left 50, top 124 | left 44, top 118 | left 20, top 120 |
| Pillars | objects, medium | seven, standing in the water, one per day, taller for a warmer high; their box is in `kit/spec/MOTION.md` 12.6 | same | same; drawn 42 px wide with gaps of 10 px inside the group's box, x 25 to 368 |
| Platform icons | objects, medium | one floating above each pillar | same | same |
| Label rows | type | day labels at y 668; columns 156.4 px apart, first centre at x 236 | day labels at y 716; columns 138.7 px apart | day labels at y 699; each column centred on its pillar as drawn: 50.2 px apart, first centre at x 46 |

| Slot | Reads | Value names |
|---|---|---|
| Title | "This week" | none |
| Place | "Denver, Colorado" | `place.name`, `place.state` |
| Sentence | "Warmest on Sunday." then "Thunderstorms Monday afternoon." | `week.summary` |
| Days | "TODAY" "84°" "57°" "40%"; "FRI" "86°" "58°"; "SAT" "88°" "60°"; "SUN" "91°" "62°"; "MON" "85°" "59°" "60%"; "TUE" "74°" "54°" "40%"; "WED" "79°" "55°" | `day[d].name`, `day[d].high`, `day[d].low`, `day[d].pop` |

- Under each pillar, four fixed rows: day, high (white, weight 600), low (74% white), chance of rain (light blue). The chance shows only on a day whose icon is rain, showers, a storm or snow; its row stays empty on other days so the rows line up.
- Pillar height follows the high. Test: for any two days, the pillar of the warmer high is not shorter.
- The day labels follow the pillars' columns on every layout: each column of type is centred on its own pillar as drawn. On iPhone the pillars follow the picture's heights and the group's box and not its widths (`kit/spec/MOTION.md` 12.6): each is drawn 42 px wide where iPhone 3 has 34.5 px, so the columns stand (368 - 25 - 42) / 6 = 50.2 px apart with the first centre at x 46, where the picture has 51.3 px and x 42. Fallback, as that file gives it: the picture's widths, and then the picture's columns.
- R17: a day is not a control in the first version; there is no page for one day.
- What changes: the icons, the heights, the sentence. "TODAY" is always the first column.

### The five reading pages (screens 4 to 8) share one layout

- Text block at left 50, top 124 (iPad left 44, top 118; iPhone left 20, top 120), top to bottom: a label with its glyph (20 px; 18 px on iPhone); the reading at 60 px with its unit at 28 px (46 px and 22 px on iPhone); one line; one sentence; a row of up to three facts, each 130 px wide (118 px on iPhone), a label over a value.
- The instrument (object, large) fills the right of the frame on Desktop and iPad and the middle on iPhone. Its marks are type set on it. Its box is in `kit/spec/MOTION.md` 12.6. The five pages share one camera on each layout, so a change of page holds the horizon: y 552 on Desktop, y 565 on iPad and y 519 on iPhone. Humidity on iPhone is built at y 519 and not at the y 540 of iPhone 5.
- Hour chart (Wind, Humidity and Pressure only): eight columns. Each has a value on top, a dot whose height follows the value within a 25 px band, and an hour label under it. Desktop: columns 52 px wide from x 42, values at y 384, labels at y 452. iPad: from x 36, values at y 364, labels at y 420. iPhone: columns 45.6 px apart from x 15, values at y 648, labels at y 706, and only columns 1, 3, 5 and 7 carry a label.
- The first column is lit and its label is "NOW". It holds the reading now and stands in for the nearest whole hour h0; columns 2 to 8 are h0 + 1 to h0 + 7 hours. On the showcase day the labels read "NOW", "9 PM", "10 PM", "11 PM", "12 AM", "1 AM", "2 AM", "3 AM" (iPhone: "NOW", "10 PM", "12 AM", "2 AM").
- The bottom row is as section 3 says. Neither the facts nor the hour columns are controls.
- Test, on each of the five: the reading equals the same value on Now after rounding (section 7).

### Screen 4. Wind

Purpose: the wind in full: speed, gusts, direction, a named strength and the next hours. Instrument: a glass compass ring with wind moving through it and an arrow that points where the wind is going.

| Slot | Reads | Value names |
|---|---|---|
| Label | glyph `wind`, "WIND" | none |
| Reading | "9 mph" | `wind.speed` |
| Line | "From the west" | `wind.dir` in words |
| Sentence | "Easing to 4 mph overnight." | `wind.outlook` |
| Facts | "GUSTS" / "17 mph"; "DIRECTION" / "W 270°"; "SCALE" / "Gentle breeze" | `wind.gust`; `wind.dir`, `wind.deg`; `wind.scale` |
| Hour chart | "9", "8", "7", "6", "5", "5", "4", "4" | `wind.speed`, then `hour[k].wind` |
| Marks | "N", "E", "S", "W" round the ring; the side the wind comes from is lit ("W") | `wind.dir` |

- The arrow points to `wind.deg` + 180 degrees. With calm air (0 mph) the reading is "0 mph", the line reads "Calm" and the arrow rests.
- `wind.scale` is the Beaufort name for the speed; the names are in section 6.
- What changes: the lit mark, the arrow, how fast the wind moves through the ring (law M7).

### Screen 5. Humidity

Purpose: the humidity in full, with dew point, comfort, visibility and the next hours. Instrument: a glass water drop with gauge marks, filled to the humidity.

| Slot | Reads | Value names |
|---|---|---|
| Label | glyph `drop`, "HUMIDITY" | none |
| Reading | "71%" | `hum.value` |
| Line | "Dew point 54°" | `hum.dew` |
| Sentence | "A little drier once the rain ends." | `hum.outlook` |
| Facts | "COMFORT" / "Comfortable"; "VISIBILITY" / "9 mi"; "LOWEST TONIGHT" / "64%" | `hum.comfort`; `hum.visibility`; `hum.low_tonight` |
| Hour chart | "71", "70", "66", "64", "65", "67", "69", "71" | `hum.value`, then `hour[k].hum` |

- VISIBILITY is in whole miles. A value under 1 mile before rounding reads "Under 1 mi", so the fact never reads "0 mi"; 10 miles or more reads "10 mi" (section 6, row 45). Test: in the `fog` set of the showcase data the fact reads "Under 1 mi".

- The fill level of the drop equals the reading. Test: at 71% the water line stands at 71% of the gauge, within 2%.
- R18: the third fact reads "LOWEST TONIGHT" when h0 is from 4 PM to 3 AM and "LOWEST TODAY" otherwise, the same split as R15. Where the place has neither a sunrise nor a sunset in the day ahead (a polar night, a polar day) it reads "LOWEST AHEAD" and takes in every hour held.

### Screen 6. Pressure

Purpose: the pressure in full, with its trend and the next hours. Instrument: a glass barometer ring with tick marks and a needle.

| Slot | Reads | Value names |
|---|---|---|
| Label | glyph `gauge`, "PRESSURE" | none |
| Reading | "29.92 in" | `pres.value` |
| Line | "Steady" | `pres.trend` |
| Sentence | "Rising slowly overnight." | `pres.outlook` |
| Facts | "NEXT 6 HOURS" / "+0.05 in"; "PAST 3 HOURS" / "+0.01 in" | `pres.next6`; `pres.past3` |
| Hour chart | "29.92", "29.92", "29.93", "29.94", "29.95", "29.96", "29.97", "29.98" | `pres.value`, then `hour[k].pres` |
| Marks | "LOW" at the left of the dial, "HIGH" at the right | none |

- Pressure is measured in inHg and written "in" on every screen, as the pictures write it.
- R19: the third fact of the pictures, "SEA LEVEL" / "1013 hPa", is not built, because the planner's unit list is °F, mph, inHg, inches and miles only. The page has two facts. Fallback: if hPa is allowed later, the fact returns as drawn.
- R20: the needle stands straight up at 29.92 in and turns 60 degrees for each 1.00 in, left for lower and right for higher, stopping at 75 degrees either way. `pres.trend` reads "Rising" when `pres.past3` is +0.02 in or more, "Falling" when it is -0.02 in or less, and "Steady" between.

### Screen 7. Sun

Purpose: the next sunset or sunrise, the length of the day and the last light. Instrument: a glass arch from sunrise to sunset with a glass sun on it. No hour chart.

| Slot | Reads | Value names |
|---|---|---|
| Label | glyph `sunset`, "SUNSET" | `sun.next` |
| Reading | "8:30 PM" | `sun.next_time` |
| Line | "In 48 minutes" | `sun.until` |
| Sentence | "Golden light until the sun goes down." | `sun.outlook` |
| Facts | "SUNRISE" / "5:32 AM"; "DAYLIGHT" / "14 h 58 min"; "LAST LIGHT" / "9:03 PM" | `sun.rise`; `sun.daylight`; `sun.last_light` |
| Facts, from sunset to sunrise | "SUNSET" / "8:30 PM"; "DAYLIGHT" / "14 h 58 min"; "FIRST LIGHT" / "4:59 AM" (the showcase day with the time set to 10:00 PM) | `sun.set`; `sun.daylight`; `sun.first_light` |
| Marks | "5:32 AM" at the left foot of the arch, "8:30 PM" at the right foot | `sun.rise`, `sun.set` |

- The arch has two makes (`kit/spec/MOTION.md` 12.6): a wide arch on Desktop and iPad and a narrow arch on iPhone. The two marks stand at the feet of the make that is drawn; their words do not change.

- R21: the label and reading show the next sun event. From sunrise to sunset: "SUNSET", glyph `sunset`, the sunset time, and the first fact is "SUNRISE". From sunset to sunrise: "SUNRISE", glyph `sunrise`, the sunrise time, the first fact is "SUNSET" and the third is "FIRST LIGHT" (`sun.first_light`). Which day each value then belongs to, and how first light is found, are ruled in `kit/spec/DATA.md` 3.7 (D43). The same word shows on Now. The bottom row always says "Sun".
- `sun.until` reads "In 48 minutes" under one hour and "In 9 h 12 min" from one hour up.
- The glass sun stands on the arch at the share of the day that has passed; at night it rests under the water line at the foot it will rise from. Test: at 7:42 PM, with the day running 5:32 AM to 8:30 PM, the sun stands at 94.7% of the way along the arch, within 1%.
- If there is no sunset or sunrise in the next 24 hours (far northern Alaska), the reading is hidden and the line reads "No sunset today." or "No sunrise today.".

### Screen 8. Moon

Purpose: how much of the moon is lit, its phase, and when it sets, rises and is next full. Instrument: a glass moon lit as the real moon is, with glass stars beside it. No hour chart. Reached only from the bottom row.

| Slot | Reads | Value names |
|---|---|---|
| Label | glyph `clear-night` (mirrored), "MOON" | none |
| Reading | "21%" | `moon.lit` |
| Line | "Waxing crescent" | `moon.phase` |
| Sentence | "Sets before midnight. Stars after." | `moon.outlook` |
| Facts | "MOONSET" / "11:46 PM"; "MOONRISE" / "10:45 AM"; "FULL MOON" / "June 29" | `moon.set`; `moon.rise`; `moon.next_full` |

- The lit share of the glass moon equals the reading, and the lit side is the true side for the place and date. Test: at 21% the lit share of the disc is 21%, within 2%. The sun and moon values are computed, never written by hand, so three of them differ from the pictures (section 12, row 23).
- The first two facts are in the order they will happen. On the day of a full moon the third fact reads "FULL MOON" / "Tonight".

### The Map (screens 9 to 12) is one live map with four layers

Purpose: the weather across the country now and over the next 24 hours. Its lead object is the map: a glass slab in the shape of the land, lying in dark water, with the layer's weather standing on it.

| Region | Kind | Desktop 9 to 12 | iPad 9 to 12 | iPhone 9 to 12 |
|---|---|---|---|---|
| Title block | type | top left at the margin: "United States" then "Thursday, June 18" | same | left 20, top 60: "Mountain West" then "Thursday, June 18" |
| Layer row | type, control | left 50, top 116 | left 44, top 110 | left 20, top 676 |
| Legend | type and a colour bar | left 50, top 158, 176 px wide | left 44, top 152, 176 px wide | left 20, top 232, 150 px wide |
| Headline block | type | bottom left at the margin: the stamp, the headline at 28 px, the line | same | left 20, top 124, 353 px wide; headline at 22 px |
| Time bar | glass panel, control | left 540, 818 x 56 px, bottom edge at the margin | left 540, 610 x 56 px, bottom edge at the margin | left 20, top 714, 353 x 52 px |
| Map | object, large | fills the frame | same | same |
| Storm cells | objects | one over each warned storm, with a violet glow | same | same, when in view |
| Chips | type | at cities, up to 12 | up to 11 | up to 5 |

- One map, one camera. Changing the layer changes only what stands on the slab; the land, the view, the step and the chips' places do not move. Test: the dot of every city sits within 0.5 px of the same spot on all four layers.
- Opening view: Desktop and iPad open on the lower 48 states. iPhone opens on the region round the current place. The Map tab keeps the last view while the app stays open.
- R22: the title follows the view. A view 40 degrees of longitude wide or wider reads "United States". A view from 8 to 40 degrees wide reads the name of the region that holds its centre: "Northwest", "California", "Mountain West", "Southwest", "Northern Plains", "Southern Plains", "Midwest", "Great Lakes", "South", "Southeast", "Northeast". A view under 8 degrees wide reads the name of the state that holds its centre. Mountain West runs from Boise to El Paso (about 31 to 45 degrees north, 102 to 117 degrees west); the build draws the other ten boxes so that every point of the lower 48 falls in exactly one. Test: each of the 100 largest cities of the lower 48 falls in exactly one region.
- R23: the first version maps the lower 48. For a place in Alaska or Hawaii the Map opens on the lower 48 with no selected chip. The view can be 3 to 62 degrees wide and its centre stays over the lower 48.
- Moving the map: drag pans; pinch, the wheel, double tap, and the + and - keys zoom; arrow keys pan when the map has focus. The headline, the line and the chips are worked out again when the view has rested for half a beat, and change by a fade.

The layer row holds "Rain", "Temperature", "Wind", "Cloud", styled like the bottom row of the reading pages. Tapping a word changes `layer`.

| Layer | Legend | Chip value | Note on the selected chip |
|---|---|---|---|
| Rain | colour bar, "LIGHT" at the left, "HEAVY" at the right | `city.temp` ("64°") | `city.condition` ("Light rain") |
| Temperature | colour bar, "COOLER" and "WARMER" | `city.temp` | "Feels like 62°" |
| Wind | colour bar with "0", "15", "30" and "mph" | `city.wind` ("9 mph") | "Gusts 17" |
| Cloud | bar with "0%", "50%", "100%" | `city.cloud` ("70%") | `city.sky` ("Mostly cloudy") |

Chips:

- A chip is a dot on the city and a glass label 14 px to its right: name (88% white), value (white, weight 600), note (76% white). The dot is 6 px; the selected one is 10 px with a halo and its label is darker with a light edge. A city under a warning has a violet dot and a 28 px leader line to its label; this is the storm chip.
- The selected chip is the place in view, when it is in the view.
- The storm chip's note on Rain is "Thunderstorms until 11 PM EDT", then "Thunderstorms", then "Storms", then nothing: the longest that fits. On Wind it is "Gusts 70".
- R24: which cities get a chip, in this order: the place in view; cities under a warning (Tornado Warning first); cities named in the headline or the line; the eleven anchor cities (Denver, Atlanta, Phoenix, Chicago, New York, Seattle, Miami, Dallas, Los Angeles, San Francisco, Minneapolis); then other cities in view by population. A chip is placed to the right of its dot; if it would come within 8 px of a chip already placed, a text block, the legend, the layer row, the time bar, the tab pill or the margin, it is tried to the left; if it still collides it is left out, and so is its dot. A note is dropped before a chip is.
- Tapping a chip that is not selected makes that city the place in view; the map stays open. Tapping the selected chip opens Now. Tapping a storm chip or a storm cell opens Storm. On Desktop a chip under the pointer shows its note.
- R25: when a warned storm lies outside the view, a storm pointer stands at the edge of the map nearest to it: a violet dot and the city name ("Atlanta"). At most three. Tapping one pans the map to the storm. Fallback: left out; the storm is then reached by panning or from Places.

The headline block:

- The stamp reads "NOW · 7:42 PM" (`place.time` of the place in view). The headline and the line are written sentences (`map.headline`, `map.line`) about the area in view and the open layer.

| Layer | United States view (Desktop 9 to 12, iPad 9 to 12) | Mountain West view (iPhone 9 to 12) |
|---|---|---|
| Rain | "Storms over Atlanta." / "Thunderstorms until 11 PM EDT." | "Rain over the Front Range." / "Moving east at 18 mph. Rain ends in Denver by 10 PM." |
| Temperature | "Heat in the Southwest." / "103° in Phoenix. Cooler behind the rain in Denver." | "Heat in the Southwest." / "96° in El Paso. Cooler behind the rain in Denver." |
| Wind | "Wind across the Plains." / "South at 21 mph in Omaha. Gusts to 70 mph near Atlanta." | "Wind across the Plains." / "Strongest east of Denver. 12 mph in Albuquerque." |
| Cloud | "Cloud over the Great Lakes." / "Overcast in Chicago and Seattle. Storm cloud over Atlanta." | "Cloud over the Northwest." / "Overcast north of Boise. Clear south of Albuquerque." |

Showcase chip values, United States view: Denver 64°, 9 mph, 70%; Atlanta 79°, 18 mph, 96%; Phoenix 103°, 7 mph, 0%; Chicago 77°, 15 mph, 100%; New York 75°, 9 mph, 30%; Seattle 63°, 6 mph, 100%; Miami 83°, 10 mph, 10%; Dallas 93°, 16 mph, 10%; Los Angeles 70°, 8 mph, 5%; San Francisco 59°, 14 mph, 35%; Minneapolis 74°, 12 mph, 40%; Omaha 21 mph (Wind only, named in the line). Mountain West view: Albuquerque 85°, 12 mph, 10%; El Paso 96°, 11 mph, 0%; Boise 82°, 8 mph, 30%.

The time bar:

- A glass pill with a round play button at its left, then 25 ticks, one per hour step from 0 to 24, every third tick taller, and a knob. Desktop and iPad label every third step: "NOW", "11 PM", "2 AM", "5 AM", "8 AM", "11 AM", "2 PM", "5 PM", "8 PM". iPhone labels every sixth: "NOW", "2 AM", "8 AM", "2 PM", "8 PM".
- Step 0 is NOW and stands in for the nearest whole hour h0; step k is h0 + k hours. R26: the hours on the bar are in the time zone of the place in view and carry no zone letters. A storm note keeps its own zone letters.
- R27: play is as `kit/spec/MOTION.md` 8.2 gives it, one hour step per beat. The knob runs from step 0 to step 24 in 6 bars (24 beats), holds 2 beats at step 24, and returns to NOW in 6 beats at a constant 4 hours per beat, the limit of `kit/spec/MOTION.md` 9.5 (Planner's ruling, Dec 4, 2026: a return in 1 bar would move the sky 6 hours per beat). One play is 8 bars, and it repeats until paused. Reason: every hour label then lights on a beat, and one play is one schedule. Fallback: if the limit of `kit/spec/MOTION.md` 9.5 is halved, the return takes 12 beats at 2 hours per beat, the knob rests 2 beats at NOW, and one play is 10 bars. The layer moves smoothly between steps. Dragging the knob or tapping the bar goes to a step, as `kit/spec/MOTION.md` 9.5 says: the time shown follows the knob, and the light of day and night on the map follows no faster than 4 hours per beat (MOTION 9.5). Keys with the bar in focus: Left and Right move one step, Home returns to NOW, Space plays or pauses. Test: k beats after play is pressed the knob is on step k, for k 0 to 24; it is still on step 24 at 26 beats and back on step 0 at 32 beats; back on step 0 at 38 beats in that case.
- Away from step 0 the stamp reads "FORECAST · FRI 2 AM" (the day in three capitals, then the hour), the headline and the line are hidden because they speak of now, and each chip shows its forecast value for that step or no value.
- If fewer than 24 forecast steps exist, the ticks past the last one are dim and cannot be reached.

### Screen 9. Map, rain

Purpose: where it rains now and next. On the slab stand glass clouds with blue rain light where rain falls, and a storm cell with lightning and a violet glow over each warned storm. Words and legend as in the tables above. Opens when the Map tab is tapped for the first time.

### Screen 10. Map, temperature

Purpose: how warm it is across the view. The slab is lit from inside, from cool blue to warm amber and red. The storm chip keeps its violet dot and shows no note.

### Screen 11. Map, wind

Purpose: how strong the wind is and where it goes. Glass wind streaks flow over the slab, thicker and faster where the wind is stronger, each along the true wind direction (law M7).

### Screen 12. Map, cloud

Purpose: how much of the sky is covered. Glass cloud banks lie over the slab, as thick as the cover. A storm cloud stands where a warned storm is.

### Screen 13. Storm

Purpose: one storm's own page: where it is, how long the warning lasts, how it moves and how strong it is. Its lead object is the storm sculpture, a tall glass cloud shaped from the storm's own radar profile, standing on a piece of the map slab, with a glass measuring rod beside it.

| Region | Kind | Desktop 13 | iPad 13 | iPhone 13 |
|---|---|---|---|---|
| Heading block | type, control | left 50, top 124 | left 44, top 118 | left 20, top 120 |
| Facts | type | four in one row under the heading | two by two under the heading | four in one row at left 20, top 714, 353 px wide |
| Storm sculpture | object, large | right of centre; its box is in `kit/spec/MOTION.md` 12.8 | right of centre | centre; the narrower make of 12.8 |
| Measuring rod | object, with type marks | marks at x 1216 | marks at x 1077 | marks at x 309 |

| Slot | Reads | Value names |
|---|---|---|
| Warning line | a violet dot, "SEVERE THUNDERSTORM WARNING" | `storm.event` |
| Place | "Atlanta, Georgia" | `storm.place`, `storm.state` |
| End time | "Until 11:00 PM EDT" | `storm.until` |
| Fact 1 | "MOVING" / "NE 25 mph" / "Toward Athens" | `storm.dir`, `storm.speed`, `storm.toward` |
| Fact 2 | "TOP GUST" / "70 mph"; on iPhone "GUST" / "70 mph" | `storm.gust` |
| Fact 3 | "LARGEST HAIL" / "1.00 in" / "Quarter size"; on iPhone "HAIL" | `storm.hail`, `storm.hail_name` |
| Fact 4 | "CLOUD TOP" / "50,000 ft" | `storm.top` |
| Rod marks | "50,000 ft", "40,000", "30,000", "20,000", "10,000" | `storm.top` |

- The heading block is one control and opens Warning. The facts are not controls.
- Rod marks stand every 10,000 ft from 10,000 up, evenly spaced, and the top mark is the cloud top with "ft". R28: when the top is not a round 10,000 (say 47,000 ft), the top mark stands at its true height and a round mark closer than 4,000 ft to it is left out. The top of the sculpture stands level with the top mark. Test: the highest point of the sculpture and the top mark are within 6 px in height.
- Up to 8 storms exist at once, sorted Tornado Warning first. R29: the Storm page shows one storm and has no control to step to the next; other storms are opened from the Map.
- What changes: the event name, every fact, the shape and height of the sculpture, the lightning inside it. A fact with no value is hidden and the others close up.

### Screen 14. Warning

Purpose: the warning in the weather service's own words, on a dark glass sheet over the Storm page. The storm sculpture stays in view beside the sheet (Desktop, iPad) or above it (iPhone).

| Region | Kind | Desktop 14 | iPad 14 | iPhone 14 |
|---|---|---|---|---|
| Sheet | glass panel | left 50, top 108, 430 x 634 px | left 44, top 108, 430 x 682 px | from top 371 to the bottom, 393 px wide, with a grab bar 36 x 5 px at its top |
| Close button | control | round, 20 px in from the sheet's top right | same | same |
| Heading and facts | type | the Storm heading, then the four facts two by two, with "TOP GUST" and "LARGEST HAIL" on every size | same | same |
| Text | type | the parts below, in order | same | same; the sheet scrolls |

| Part | Label | Reads on the showcase day | Value name |
|---|---|---|---|
| 1 | none | "At 9:38 PM EDT, a severe thunderstorm was located over Decatur, moving northeast at 25 mph." | `warning.text` |
| 2 | "HAZARD" | "70 mph wind gusts and quarter size hail." (full white) | `warning.hazard` |
| 3 | "SOURCE" | "Radar indicated." | `warning.source` |
| 4 | "IMPACT" | "Hail damage to vehicles is expected. Expect considerable tree damage. Wind damage is also likely to mobile homes, roofs and outbuildings." | `warning.impact` |
| 5 | "WHAT TO DO" | "For your protection move to an interior room on the lowest floor of a building." | `warning.action` |
| 6 | "IN THE PATH" | "Decatur, Tucker, Stone Mountain, Lilburn, Snellville and Lawrenceville. DeKalb, Gwinnett and northeastern Fulton counties." | `warning.path` |
| 7 | none | "National Weather Service Peachtree City GA · Issued 9:38 PM EDT" (74% white) | `warning.office`, `warning.issued` |

- The seven parts above are sample text for Showcase mode. In Live mode each part is the service's own words for that warning, never reworded. Only four things are changed, as `kit/spec/DATA.md` 3.9 rules: broken lines are rejoined, capitals become sentence case, the time is written in the form "9:38 PM EDT", and "NWS" is written out in the office line. A part the warning does not have is hidden with its label.
- R30: the sheet scrolls inside itself on every size. On iPhone it rests at top 371 and can be dragged up to top 104; dragging it down past top 500 closes it.
- Closing: the close button, the Escape key, a tap on the storm outside the sheet, or the drag down on iPhone. Closing returns to Storm. The Back pill goes to the Map.
- On iPhone the sheet covers the tab pill.
- Opening the sheet moves nothing in the scene: the camera and the storm stay where Storm has them (`kit/spec/MOTION.md` 12.6 and 12.8). On Desktop and iPad the storm stands clear of the sheet at its right. On iPhone the sheet covers the lower part of the storm and its top stays in view above the sheet, as on iPhone 14. The scene is not dimmed outside the sheet's own shadow.

### Screen 15. Search

Purpose: type a city name and pick from matching places, each with its weather now.

| Region | Kind | Desktop 15 | iPad 15 | iPhone 15 |
|---|---|---|---|---|
| Field | control | top right, 300 x 44 px: the `search` glyph, the typed text, the text cursor, a round clear button 18 px wide | same | left 20, top 60, 289 x 44 px, the same parts |
| Cancel | control | none | none | "Cancel" at the right of the field |
| List | glass panel | 300 x 282 px under the field, top 102; six rows 45 px apart; the first row lit | same | rows 56 px apart from y 124, a hairline between rows; no row lit |
| Behind | scene | the screen underneath, not moved, dimmed evenly to 0.72 of its brightness (a starting number; `kit/spec/MOTION.md` 7.6) | same | a plain dark screen, no scene |
| Keyboard | device | none | the device's own | the device's own, from y 561 on iPhone 15 |

| Row | Reads | Icon | Value names |
|---|---|---|---|
| 1 | "Seattle" / "Washington" / "63°" | I27 | `result[i].name`, `result[i].state`, `result[i].icon`, `result[i].temp` |
| 2 | "SeaTac" / "Washington" / "62°" | I27 | the same |
| 3 | "Seaside" / "California" / "59°" | I27 | the same |
| 4 | "Seal Beach" / "California" / "70°" | I01 | the same |
| 5 | "Searcy" / "Arkansas" / "79°" | I06 | the same |
| 6 | "Seagoville" / "Texas" / "91°" | I06 | the same |

- The typed text on the showcase day is "Sea". The typed letters are white, weight 600, in each name; the rest of the name is 74% white.
- Results come by prefix of the city name, then by population, largest first, six at most, United States only. One rule serves both modes; `kit/spec/DATA.md` holds the rule in full and the population file. That gives the order above, which is not the order drawn on Desktop 15: Seaside, Oregon, third on the picture, ranks tenth and is not shown.
- Results appear from the first letter. A row's icon and temperature appear when they arrive; the row does not wait for them.
- R31: with an empty field the list shows the last six places opened, under the label "RECENT"; with none, no such rows. Until location is on, the first row of the empty list is the location control: the `pin` glyph and "Use my location". Tapping it is the only thing that makes the device ask for location. When location is granted that place becomes the current place and its Now opens.
- Keys: Down and Up move the lit row; Enter opens the lit row, or the first row when none is lit; Escape leaves Search. The clear button empties the field and keeps the cursor in it. "Cancel", a tap outside the list on Desktop and iPad, and Escape all return to the screen underneath. The search key of the iPhone keyboard opens the first row.
- Loaded by its address alone, Search stands over Now for the place in view, and leaving it returns to Now. The test of the Addresses section compares it with Search reached from Now. Planner's ruling, Dec 4, 2026. Reason: the approved pictures show Search over Now. Fallback: none needed. Test: a fresh load of `/search` draws the same picture as Search opened from Now, and Escape then leaves Now on screen.
- Choosing a row makes that city the place in view and opens its Now. It is not saved until "Add" is tapped there (R13).
- R32: the iPhone keyboard on iPhone 15 is the device's own and is never drawn by the app. In the film the frame is taken with `chrome=1`, which draws a keyboard plate for that shot only.

### Screen 16. Places

Purpose: the saved places side by side, each with its local time and weather now. Its lead objects are the domes.

| Region | Kind | Desktop 16 | iPad 16 | iPhone 16 |
|---|---|---|---|---|
| Headline block | type | top left at the margin | same | left 20, top 60 |
| Domes | objects, medium | five glass domes on platforms in one row, each holding its place's weather; their box is in `kit/spec/MOTION.md` 12.6 | same | four, in a near row of two and a far row of two; see the rule on the far row |
| Cells | type, controls | five under the domes at y 670, left edges at x 50, 329, 607, 886, 1166 | five at y 718 | four, 166 px wide: the near row at (20, 685) and (207, 685); the far row under its domes as drawn, see the rule on the far row |
| Page dots | control | only when there are more than five places; centred on the foot line | same | two dots 6 px wide at y 762, the first lit |
| Foot line | type, control | the word "Sources", right edge at the right margin, centred on y 768 | the same, centred on y 812 | the same, centred on y 765, the line of the page dots |

| Slot | Reads | Value names |
|---|---|---|
| Headline | "Storms over Atlanta." | `places.headline` |
| Line | "Rain ends in Denver by 10 PM. Quiet elsewhere." | `places.line` |
| Cell 1 | "7:42 PM" and a small arrow / "Denver" "64°" / "Light rain" "H 84° L 57°" | `place.time`, `place.is_current`, `place.name`, `now.temp`, `now.condition`, `day[0].high`, `day[0].low` |
| Cell 2 | "7:42 PM" / "Nampa" "83°" / "Sunny" "H 91° L 60°" | the same |
| Cell 3 | "6:42 PM" / "Seattle" "63°" / "Fog" "H 68° L 54°" | the same |
| Cell 4 | "9:42 PM" / "Atlanta" "79°" / "Storms" "H 88° L 71°" | the same |
| Cell 5 | "9:42 PM" / "New York" "75°" / "Clear" "H 82° L 67°" | the same |

- The arrow marks the current place. With location on it is always the first cell and cannot be removed. In a cell the H value is white, weight 600, and the L value 74% white. The condition uses the short form where one exists ("Storms").
- A cell and its dome are one control: it makes that place the place in view and opens Now.
- When a saved place is under a warning the headline block is a control and opens that storm's page. With no warning it is plain type.
- The far row on iPhone. The near row is as on iPhone 16: plates 165 px wide on the water at y 673, cells at (20, 685) and (207, 685). The far row is the same glass in true perspective, twice as far (`kit/spec/MOTION.md` 12.6): its plates are 81 px wide on the water at y 500 and its domes about 68 px wide, not the size iPhone 16 draws them. Each far cell of type sits under its own dome as drawn, on that dome's column, and not at the (20, 416) and (207, 416) of the picture.
- UNKNOWN until Phase 2 (engine and blockout): whether a far cell fits there. A far cell passes when its four lines keep the type sizes of section 8, stand at least 12 px clear of the near domes and of the other far cell, keep a 44 px target and pass the contrast test of section 8. If both far cells pass, the far row stands. If either fails, the fallback of that file stands: one row of two domes at the near row's size with cells at (20, 685) and (207, 685), which pages sideways to the other places; a page then holds two places on iPhone, and the page dots count pages of two.
- R33: order is the order saved, the current place first. Desktop and iPad show five to a page, iPhone four (two under the fallback of the far row). So iPhone page 1 holds Denver, Nampa, Seattle and Atlanta, and page 2 holds New York. A sideways swipe, the page dots, and the Left and Right keys change page.
- R34: at most 12 saved places, as `kit/spec/DATA.md` rules. A thirteenth "Add" is refused with the line "Twelve places is the limit. Remove one first." where "Added" would show.
- R35: a word "Edit" stands at the right end of the headline block's first line. In edit state each cell shows a round remove button 44 px wide at its top right, cells can be dragged to a new position, and the word reads "Done". Keys in edit state: Delete removes the cell in focus; Alt with Left or Right moves it. Places are stored on the device only.
- R51: the word "Sources" stands on the foot line of Places and opens the Sources page. It is in the second line type (13 px on Desktop and iPad, 12 px on iPhone, 74% white), with its right edge at the right margin and a 44 x 44 px target centred on it. MEASURED on Desktop 16, iPad 16 and iPhone 16 with a 10 px grid, about 3 px either way: the last line of the cells ends near y 745, y 790 and y 746, and on iPhone the tab pill spans x 81 to 312 and y 786 to 830. So on Desktop and iPad the cells already stand on the margin line, and the foot line lies inside the bottom margin. It is the one named exception to the margin rule of section 8. The word is at least 12 px clear of the cells above it, of the tab pill on iPhone and of the frame's bottom edge. On the Short layout it stands at the right margin, centred 20 px above the frame's bottom edge. Reason: it is the quietest line on the quietest screen, and no other screen has a free line. Fallback: if the word in the margin reads as clutter in review, it moves to the right end of the headline block's first line, 24 px to the left of "Edit".
- What changes: every dome holds the weather kind of its place at the small scale of that kind's showcase; night places are lit as night.

### The Sources page

Purpose: the credit the sources ask for or are owed. It is a page of type, not a 17th screen: it has no object and no reference picture, and the count of 16 screens stands.

- Address `/sources`. Reached from the word "Sources" at the foot of Places (R51). The Back pill reads "‹ Places" and returns to Places; so does the Escape key. The tab pill has "Places" lit.
- The title "Sources" is in the title type at the left margin, top 124 on Desktop, top 118 on iPad, top 120 on iPhone. Under it, in body type, stand the credit lines of `kit/spec/DATA.md` 12.4, every one, in that file's order and word for word, one paragraph each, 12 px apart. The column is at most 560 px wide on Desktop and iPad, and the frame's width less the two margins on iPhone.
- In Showcase mode the first line, before the credit lines, is "Showcase day. Not real weather." in white. On a recorded day (`kit/spec/DATA.md` 10.12) the first line is "Recorded day. Real replies, played back." in its place, and no line says "Not real weather".
- When the lines run past the foot of the frame the column scrolls inside itself: by drag, wheel, two-finger scroll, and the arrow keys and Page Up and Page Down when it has focus. On iPhone the column ends 16 px above the tab pill.
- Behind the type are the sky and the water of the place in view only, with no domes and with the soft shade of section 8 under the column. They keep moving (law M1). The page needs no data and shows in every state of section 5.
- Test: the page at `/sources` holds each credit line of `kit/spec/DATA.md` 12.4 character for character; in Showcase mode its first line is "Showcase day. Not real weather."; on a recorded day its first line is "Recorded day. Real replies, played back." and the showcase line is absent; the Back pill returns to Places; the type passes the contrast test of section 8.

## 5. States no picture shows

R36. Eleven states. Each can be forced with `state=` and its name. None uses a spinner, a grey box, a red colour or an exclamation mark. In every state the sky, the water and every object on screen keep moving (law M1).

| `state=` | When | What is shown | Exact words | What still moves |
|---|---|---|---|---|
| `first-open` | the app is open and no data has arrived yet | the scene at the hour of the device's clock; the glass cloud of the opening (section 11); the tab pill and the search field; no numbers and no empty boxes. On a first open the place is Denver, Colorado | none for 4 beats; then "Reading the sky." where the condition goes | sky, water, the cloud |
| `loading` | a new place, layer or screen is waiting for data | the old values stay until the new ones arrive, then change by a fade; a slot with no old value is empty | none for 4 beats; then "Reading the sky." where the condition (Now) or the headline (Map, Places) goes | everything |
| `location-off` | "Use my location" was tapped and location is refused, cannot be found, or does not answer in 10 s | the app stays on the place in view; in Search the row gives way to one line of plain type; no cell on Places carries the arrow | "Location is off. Search a city instead." | everything |
| `outside-us` | location is granted and the device is outside the area the weather service covers (`kit/spec/DATA.md`, Outside the coverage) | the device's place is not used and no weather is shown for it. The app stays on the place in view (Denver, Colorado on a first open), and Now, Tonight, This week, the reading pages, the Map and Storm show that place unchanged. In Search the location row gives way to one line of plain type. No cell on Places carries the arrow | "No forecast for where you are. Search a city instead." | everything |
| `offline` | no connection | with stored data, every screen shows it under the limits of `stale`; the data note says why and gives the time of the oldest reading on screen in the Updated words; with none, Now shows the scene and two lines where the hero goes | data note: "No connection · Updated 6:12 PM"; with nothing stored: "No connection." then "The weather returns when you are back online." | everything; the map does not play |
| `stale` | data on screen is older than `kit/spec/DATA.md` 6.5 and 12.1 allow as now: a reading over 90 minutes old (step 3 of that file's station ladder); a rain map file over 20 minutes old; a storm whose alerts reply is over 15 minutes old or whose storm block is over 20 minutes old | the value still shows, with its own time in the Updated words (R49). For a storm the older of the two times is shown. Too old to show: a reading over 12 hours old and a forecast reply over 24 hours old hide their slots; a rain map file over 60 minutes old gives way to the forecast rain for that hour; a storm block over 40 minutes old is not used, so the storm sculpture takes its standard form with no height marks and CLOUD TOP is hidden (`kit/spec/DATA.md` 8.6). No forecast value stands in for a reading, except the condition now, as that file rules | on a reading: "Updated 6:12 PM"; Map stamp: "UPDATED · 7:20 PM", or "FORECAST · THU 8 PM" past 60 minutes; storm end line: "Until 11:00 PM EDT · Updated 9:20 PM EDT"; when Now has no value left: "No weather for this place right now." then "Trying again." | everything |
| `source-down` | one source fails and the others answer | only the slots fed by that source hide; a map layer with no data keeps its word in the layer row and, when chosen, draws the map without that layer; when the warnings source fails no storm is shown anywhere and no sentence holds the word "Quiet"; the data note says which, by the table of `kit/spec/DATA.md` 12.1 | data note, one of: "Forecast unavailable", "Rain map unavailable", "Radar unavailable", "Warnings unavailable" | everything else |
| `no-storm` | no warned storm anywhere | no storm cells, storm chips or storm pointers; the Places headline is plain type; a Storm or Warning address draws the Map | the Places headline falls to its next sentence; with nothing to tell: "Quiet everywhere." and no line. "Quiet everywhere." and "Quiet elsewhere." are said only when the warnings source answered within the last 10 minutes | everything |
| `no-places` | nothing saved | with location on: the current place alone, one dome; with location off: one empty glass dome | with location on, the line under the headline: "Search a city to add it here."; with location off: "No places yet." then "Search a city to add it here." | the dome, light moving in its glass |
| `no-match` | the typed text matches no city | the list holds two lines of plain type and no rows | "No city by that name." then "Try a city in the United States." | the scene behind on Desktop and iPad |
| `storm-ended` | the warning ends or is withdrawn while Storm or Warning is open | the dot goes from violet to 60% white; the end line changes; the facts stay as last known; the storm sculpture calms over 8 beats and its lightning stops; after 60 beats the page goes to the Map by itself, unless the Warning sheet is open | "Ended 11:00 PM EDT" in place of "Until 11:00 PM EDT" | the sculpture, slowly; the water |

- Now with the hours turned (screen 1, R50) is not one of the eleven and has no `state=` name, because the hour shown is not in the address. Two lines join it to the table. First, an hour with no forecast value cannot be shown: the point of light does not go past the last hour that has one. Second, when `first-open`, `loading` for a new place, or `offline` with nothing stored begins while the hours are turned, the time shown returns to now at once.
- A place in Alaska, Hawaii or Puerto Rico is inside the coverage for its point values (`kit/spec/DATA.md`, Outside the coverage): every screen but the Map shows it as any other place. The Map draws the lower 48 states only in version 1 (R23; section 13), so with such a place in view the Map opens on the lower 48 with no selected chip.
- R37, Planner's ruling, Dec 4, 2026: the app never asks for location by itself. The device asks only when the visitor taps "Use my location" in Search (screen 15). Reason: the first thing a visitor meets is the weather, not a question, and everything works without location. Fallback: none needed. `kit/spec/DATA.md` 1.5 rules what is done with the position.
- R49, the data note and the Updated words: the data note is one short phrase, with no full stop, in body type at 76% white, after a raised dot. The Updated words are the data note that gives the time of old data: "Updated" and the clock time of the data itself (section 6, row 48; with zone letters on Storm and Warning, row 50). On Now the note ends the date line ("Thursday, June 18 · 7:42 PM · Updated 6:12 PM"), after "Showcase" when both show. On Tonight and This week it follows the place. On a reading page it follows the line under the reading. On Storm and Warning it follows the end time ("Until 11:00 PM EDT · Updated 9:20 PM EDT"): the storm's end line gains the Updated words when the alerts reply is over 15 minutes old or the storm block is over 20 minutes old. On the Map the time goes into the stamp, not into a note: "NOW · 7:42 PM" only while the rain file is under 20 minutes old (on the other layers, while the field is that of the nearest whole hour); "UPDATED · 7:20 PM" with the file's own time from 20 to 60 minutes; the FORECAST form after that. A note of `source-down` on the Map is the last line of the headline block. Search, Places and the Sources page show no note. One note at a time, in this order: "No connection" (followed by the Updated words), then a note of `source-down`, then the Updated words. The words of the notes are this file's; the ages are those of `kit/spec/DATA.md` 6.5 and 12.1 and move if that file's Phase 0 measure moves them. A warning past its end time is treated as ended whatever the data says. Fallback: if a note does not fit its line at the iPhone size, it takes the line under it.
- Test: each state, forced by address at each of the three sizes, shows exactly the words above, passes the contrast test of section 8, and passes the motion test of law M1. Test: with the alerts reply aged 16 minutes, and with the storm block aged 21 minutes, the end line on Storm ends with the Updated words and the older time; with the block aged 41 minutes CLOUD TOP is hidden.

## 6. The copy table

One spelling for each thing. The canonical form is used wherever it fits. The short form is used only in the places named. There is no third form. Small labels are stored as written here and are always drawn in capitals.

| No. | Canonical | Short form | Where the canonical is used | Where the short form is used |
|---|---|---|---|---|
| 1 | "Now", "Map", "Places" | none | tab pill; Back pill ("‹ Now", "‹ Map", "‹ Places") | |
| 2 | "Search a city" | none | search field | |
| 3 | "Cancel", "Add", "Added", "Edit", "Done" | none | Search on iPhone; Now; Places | |
| 4 | "Wind", "Humidity", "Pressure", "Sun", "Moon" | none | bottom row (page names) | |
| 5 | "Rain", "Temperature", "Wind", "Cloud" | none | layer row | |
| 6 | "Denver, Colorado" | "Denver" | Now on Desktop and iPad, Tonight, This week, Storm, Warning | Now on iPhone, chips, cells; Search sets city over state |
| 7 | "Thursday, June 18 · 7:42 PM" | "Thursday, June 18" | Now on Desktop and iPad | Now on iPhone, Map |
| 8 | "NOW" | none | hour ring, Tonight, hour charts, time bar, Map stamp | |
| 9 | "Showcase" | none | end of the date line on Now in Showcase mode (" · Showcase"); never in `mode=capture`. On a recorded day the word is "Recorded" in its place (" · Recorded"), under the same rule | |
| 10 | "TODAY", "FRI", "SAT", "SUN", "MON", "TUE", "WED", "THU" | none | week rows, Map stamp | sentences spell the day out ("Sunday") |
| 11 | "Feels like 62°" | none | Now, Temperature chip note | |
| 12 | "High 84° · Low 57°" | "H 84° L 57°" | Now | cells on Places |
| 13 | "WIND", "HUMIDITY", "PRESSURE", "SUNSET", "SUNRISE", "MOON" | none | reading labels on Now and on the reading pages | |
| 14 | "Gusts 17 mph" | "Gusts 17" | Wind page fact ("GUSTS" / "17 mph") | third line on Now, Wind chip note |
| 15 | "Dew point 54°" | none | Now, Humidity | |
| 16 | "In 48 minutes" | "In 48 min" | Sun page | third line on Now |
| 17 | "In 9 h 12 min", "14 h 58 min" | none | Sun page, Now | |
| 18 | "GUSTS", "DIRECTION", "SCALE", "COMFORT", "VISIBILITY", "LOWEST TONIGHT", "LOWEST TODAY", "LOWEST AHEAD", "NEXT 6 HOURS", "PAST 3 HOURS", "SUNRISE", "SUNSET", "DAYLIGHT", "LAST LIGHT", "FIRST LIGHT", "MOONSET", "MOONRISE", "FULL MOON" | none | fact labels on the reading pages | |
| 19 | "N", "E", "S", "W"; "LOW", "HIGH" | none | marks on the Wind and Pressure instruments | |
| 20 | "From the west" | "W" | Wind line | Now, Wind fact, Storm fact ("NE") |
| 21 | "LIGHT", "HEAVY", "COOLER", "WARMER", "0", "15", "30", "mph", "0%", "50%", "100%" | none | Map legends | |
| 22 | "FORECAST", "UPDATED" | none | Map stamp: "FORECAST" off step 0 and for a rain file over 60 minutes old; "UPDATED" for a rain file 20 to 60 minutes old (section 5) | |
| 23 | "SEVERE THUNDERSTORM WARNING", "TORNADO WARNING" | none | Storm, Warning, iPhone Now; on Desktop and iPad Now as "Severe Thunderstorm Warning" | |
| 24 | "Until 11:00 PM EDT" | "until 11 PM EDT" | Storm, Warning, Now | chip note and Map line, inside a sentence |
| 25 | "Thunderstorms" | "Storms" | Map note and line, This week sentence, condition on Now | cells on Places, the narrowest storm chip, headlines ("Storms over Atlanta.") |
| 26 | "MOVING", "Toward Athens", "CLOUD TOP" | none | Storm, Warning | |
| 27 | "TOP GUST" | "GUST" | Storm on Desktop and iPad, Warning on every size | Storm on iPhone |
| 28 | "LARGEST HAIL" | "HAIL" | the same | Storm on iPhone |
| 29 | "Quarter size" | none | Storm, Warning | |
| 30 | "HAZARD", "SOURCE", "IMPACT", "WHAT TO DO", "IN THE PATH" | none | Warning | |
| 31 | "RECENT", "Use my location" | none | Search | |
| 32 | the state strings and the data notes of section 5, the Updated words ("Updated 6:12 PM") among them | none | as section 5 says | |
| 33 | "Twelve places is the limit. Remove one first." | none | Now | |
| 34 | "Calm", "No sunset today.", "No sunrise today.", "Tonight" (as a full moon date) | none | Wind, Sun, Moon | |
| 35 | "Sources" | none | the foot line of Places; the title of the Sources page | |
| 36 | "Showcase day. Not real weather." | none | first line of the Sources page in Showcase mode. On a recorded day the first line is "Recorded day. Real replies, played back." in its place | |
| 37 | the credit lines of `kit/spec/DATA.md` 12.4 | none | the Sources page, word for word as that file gives them | |

Numbers and units. One units module writes every one of these; no screen formats a number itself.

| No. | Thing | Written | Rule |
|---|---|---|---|
| 40 | temperature | "64°" | °F, whole degrees, half rounds up, the degree sign and no letter; below zero with a minus sign ("-4°") |
| 41 | speed | "9 mph" | whole mph; the unit is small and 74% white, 3 px after the number |
| 42 | direction | "W", "NE"; "W 270°"; "From the west" | eight points on Now, Storm and chips; whole degrees on the Wind fact |
| 43 | percent | "71%" | whole percent; on readings and reading pages the sign is the small 74% white unit, 1 px after the number; in lists, week rows and chips it is full size and touches the number |
| 44 | pressure | "29.92 in"; change "+0.05 in" | inHg, two decimals, written "in"; a change always carries its sign; zero is "0.00 in" |
| 45 | distance | "9 mi"; "Under 1 mi" | whole miles; a value under 1 mile before rounding reads "Under 1 mi", so no screen reads "0 mi"; "10 mi" is the most shown |
| 46 | hail | "1.00 in" | inches, two decimals |
| 47 | height | "50,000 ft"; "40,000" on lower rod marks | feet, rounded to 1,000, with a comma |
| 48 | clock time | "7:42 PM", "5:32 AM" | 12-hour, a space before AM or PM, no leading zero, local to the place it speaks of |
| 49 | whole hour | "8 PM", "12 AM" | no minutes; 12 AM is midnight and 12 PM is noon |
| 50 | time with a zone | "11:00 PM EDT"; short "11 PM EDT" | zone letters only for a storm, in the storm's own zone; the short form only on the hour |
| 51 | length of time | "In 48 minutes"; "In 48 min"; "14 h 58 min" | whole minutes; "h" and "min" from one hour up |
| 52 | date | "Thursday, June 18"; "June 29" | weekday, month, day; no year |
| 53 | separator | " · " | a raised dot with a space each side |

Words that are values. Each list is closed: the app shows no other word in that slot.

| No. | Slot | Words | Rule |
|---|---|---|---|
| 60 | `now.condition` | the Showcase word for each weather kind: `sunny` "Sunny"; `partly_cloudy` "Partly cloudy"; `cloudy` "Cloudy"; `rain` "Rain"; `showers` "Showers"; `rainbow` "Light rain"; `heavy_rain` "Heavy rain"; `thunderstorm` "Thunderstorms"; `snow` "Snow"; `blizzard` "Blizzard"; `ice` "Freezing rain"; `fog` "Fog"; `haze` "Haze"; `smoke` "Smoke"; `dust` "Dust"; `windy` "Windy"; `hot` "Hot"; `cold` "Cold"; `tornado` "Tornado"; `hurricane` "Hurricane"; `clear_night`, `stars`, `full_moon`, `northern_lights` "Clear"; `partly_cloudy_night` "Partly cloudy" | R38. In Live mode the word comes from the weather service's code by the one table in `kit/spec/DATA.md`, so the word and the icon always agree. That table is the closed list; it holds a few more words ("Mostly sunny", "Mostly clear", "Sleet") |
| 61 | `now.note` | `rainbow` "Sun breaking through." / "Rainbow in the eastern sky."; `stars` "The moon is down." / "A sky full of stars."; `full_moon` "Full moon tonight."; `northern_lights` "Northern lights tonight." / "Look to the northern sky." | R39. Only these four kinds have a note. The two sentences of `rainbow` stay word for word. The second is the fact about the real sky; the app draws no rainbow in the far sky on Now, and the bow on screen is the showcase's own |
| 62 | `city.sky` by cloud cover | 0 to 12% "Clear"; 13 to 37% "Mostly clear"; 38 to 62% "Partly cloudy"; 63 to 87% "Mostly cloudy"; 88 to 100% "Overcast" | R40: the steps are those of `kit/spec/DATA.md`, which names the source |
| 63 | `wind.scale` by speed in mph | under 1 "Calm"; 1 to 3 "Light air"; 4 to 7 "Light breeze"; 8 to 12 "Gentle breeze"; 13 to 18 "Moderate breeze"; 19 to 24 "Fresh breeze"; 25 to 31 "Strong breeze"; 32 to 38 "Near gale"; 39 to 46 "Gale"; 47 to 54 "Severe gale"; 55 to 63 "Storm"; 64 to 72 "Violent storm"; 73 and over "Hurricane force" | STATED: the names and speeds of the Beaufort scale as the National Weather Service gives them, https://www.weather.gov/mfl/beaufort (read Dec 4, 2026). R43: the top step is written "Hurricane force", not the source's "Hurricane", so it is never read as the weather kind |
| 64 | `hum.comfort` by dew point | under 30° "Dry"; 30° to 54° "Comfortable"; 55° to 64° "Humid"; 65° to 69° "Muggy"; 70° and over "Oppressive" | R41: the steps are those of `kit/spec/DATA.md` |
| 65 | `pres.trend` | "Rising", "Steady", "Falling" | R20 |
| 66 | `moon.phase` | "New moon", "Waxing crescent", "First quarter", "Waxing gibbous", "Full moon", "Waning gibbous", "Last quarter", "Waning crescent" | by the lit share and whether it is growing |
| 67 | `storm.hail_name` | the weather service's size names, each followed by "size" ("Quarter size") | the table of sizes is in `kit/spec/DATA.md` |
| 68 | written sentences: `tonight.summary`, `week.summary`, the five outlooks, `map.headline`, `map.line`, `places.headline`, `places.line` | the showcase sentences of section 4 | R42. In Live mode each comes from a fixed list of patterns in `kit/spec/DATA.md`, filled with live values. Each is at most two short sentences, each ending in a full stop, never a question or an exclamation. When no pattern fits, the sentence is hidden |

## 7. Numbers that must agree

Each line is one test for the units module and the screens. "Equal" means the same characters after the rounding of section 6. The tests run on the showcase day. Planner's ruling, Dec 4, 2026: they also run on three recorded days (`kit/spec/DATA.md` 10.12), which the build records itself, the first in Phase 0 and the rest by the end of Phase 1: the full replies of every address of `kit/spec/DATA.md` 3.1 for Denver and the four other saved places, taken on three different dates, one of them with rain in the forecast, and kept byte for byte, each in its own folder `data/recorded/<id>/` with its `manifest.json`, beside `data/showcase/`. A test plays one by `?recorded=<id>`. Tests 7 and 32 run on the showcase day only. Reason: a live hour and a live day can truly differ in rain, and a warning's own sentence can differ from the computed speed by 5 mph (`kit/spec/DATA.md` 11.3, item 10). Fallback: if a recording cannot be made, the tests run on the showcase day alone and the status says so. Test: every numbered line below but 7 and 32 passes on each of the three recorded days. A line whose values are not on screen on a recorded day is logged as not run, not as passed.

1. Equal: `now.temp` on Now, the NOW point on Tonight, the selected chip on Map rain and Map temperature, the place's cell on Places, the place's row in Search (showcase day: "64°").
2. Equal: `now.condition` on Now, the selected chip note on Map rain, the cell on Places, allowing only the short form of row 25 ("Light rain").
3. Equal: `now.feels` on Now and in the selected chip note on Map temperature ("62°").
4. Equal: `day[0].high` and `day[0].low` on Now's feels line, Now's week row, This week and the cell on Places ("84°", "57°").
5. Equal: every `day[d].high` and `day[d].low`, d 1 to 6, on Now's week row and on This week.
6. Equal: `hour[k].temp` for every hour shown on more than one of the hours list on Now, the hour ring on iPad, the hour ring on iPhone and Tonight ("9 PM" "61°"; "11 PM" "59°"; "12 AM" "59°"; "1 AM" "58°"; "3 AM" "57°"; "5 AM" "57°"; "6 AM" "58°"; "7 AM" "61°").
7. Equal: `hour[1].pop` on Now and `day[0].pop` on This week both read "40%" on the showcase day.
8. Order: `day[0].low` is not above any hour temperature shown for tonight, and `day[0].high` is not below `now.temp`.
9. Equal: `wind.speed` on Now, the Wind reading, column 1 of the Wind hour chart and the selected chip on Map wind ("9 mph", "9").
10. Equal: `wind.gust` on Now, the Wind fact and the selected chip note on Map wind ("17"). Order: the gust is not below the speed.
11. Equal in meaning: `wind.dir` letters ("W"), words ("From the west"), degrees ("270°") and the lit mark on the instrument all name the same one of eight points; the point is the one nearest the degrees.
12. Equal: `wind.scale` is the name of section 6, row 63 for `wind.speed` ("Gentle breeze" for 9 mph).
13. Equal: the last value named in `wind.outlook` and the lowest value in the Wind hour chart when the sentence says "Easing to" ("4 mph", "4").
14. Equal: `hum.value` on Now, the Humidity reading and column 1 of the Humidity hour chart ("71%", "71").
15. Equal: `hum.dew` on Now and the Humidity line ("54°"). Order: the dew point is not above the temperature.
16. Equal: `hum.low_tonight` and the lowest value in the Humidity hour chart when that hour is in the chart ("64%", "64").
17. Equal: `hum.comfort` is the word of row 64 for `hum.dew` ("Comfortable" for 54°).
18. Equal: `pres.value` on Now, the Pressure reading and column 1 of the Pressure hour chart ("29.92 in", "29.92").
19. Sum: column 7 of the Pressure hour chart minus column 1 equals `pres.next6` after rounding to 0.01 in ("29.97" - "29.92" = "+0.05 in").
20. Equal: `pres.trend` is the word R20 gives for `pres.past3` ("Steady" for "+0.01 in").
21. Equal: the sunset time on Now, the Sun reading and the right foot of the arch ("8:30 PM"); the sunrise time in the Sun fact and at the left foot ("5:32 AM"). From sunset to sunrise: the sunrise time on Now, the Sun reading and the left foot; the sunset time in the Sun fact and at the right foot.
22. Sum: from sunrise to sunset, sunset minus sunrise equals `sun.daylight` ("8:30 PM" - "5:32 AM" = "14 h 58 min"). From sunset to sunrise, `sun.daylight` equals the sunset that follows the sunrise shown minus that sunrise, both to the minute; the right foot is the sunset just past and is not part of the sum (`kit/spec/DATA.md` 3.7).
23. Sum: sunset minus the time now equals `sun.until` ("8:30 PM" - "7:42 PM" = 48 minutes), in both forms of row 16.
24. Order: sunrise, then sunset, then `sun.last_light` ("9:03 PM") within one day. From sunset to sunrise: `sun.first_light`, then the sunrise shown.
25. Equal: `place.time` on Now, the Map stamp, the place's cell on Places and, with `chrome=1`, the status bar ("7:42 PM", "7:42").
26. Sum: each cell's local time on Places equals the time now shifted by that place's zone (Denver and Nampa "7:42 PM", Seattle "6:42 PM", Atlanta and New York "9:42 PM").
27. Equal: `place.date` on Now and the Map ("Thursday, June 18").
28. Equal: the first hour label on Now is the first whole hour after `place.time`; the hour NOW stands in for on Tonight, the hour charts and the time bar is the whole hour nearest `place.time` (both "8 PM" at 7:42 PM).
29. Equal: a city's temperature wherever it shows: Map chips on Rain and Temperature, Places, Search, the Map line (Seattle "63°", Atlanta "79°", New York "75°", Phoenix "103°", El Paso "96°").
30. Equal: a city's wind on its chip and in the Map line (Omaha "21 mph", Albuquerque "12 mph").
31. Equal: `storm.gust` on the storm chip on Map wind, in the Map wind line, on Storm, in the Warning fact and in the Warning hazard ("70").
32. Equal: `storm.dir` and `storm.speed` on Storm, in the Warning fact and in the Warning text ("NE 25 mph", "northeast at 25 mph").
33. Equal: `storm.hail` and `storm.hail_name` on Storm, in the Warning fact and in the Warning hazard ("1.00 in", "Quarter size", "quarter size hail").
34. Equal: `storm.top` in the Storm fact, at the top rod mark and in the Warning fact ("50,000 ft").
35. Equal: `storm.until` on Storm, Warning, the storm chip and the Map rain line, allowing only the short form of row 24 ("11:00 PM EDT", "11 PM EDT").
36. Order: `warning.issued` is not after the time now in the storm's zone, and `storm.until` is after it ("9:38 PM EDT", "9:42 PM EDT", "11:00 PM EDT").
37. Equal: `city.sky` is the word of row 62 for `city.cloud` ("Mostly cloudy" for "70%").
38. Equal: `moon.phase` is the name of row 66 for `moon.lit` and its direction ("Waxing crescent" for 21% and growing).
39. Equal: a place named as rain-free by an hour in one sentence is rain-free by that hour in every sentence and in the hour icons ("Rain ends by 10 PM." on Tonight, "Rain ends in Denver by 10 PM." on the Map and Places, a clear icon at 10 PM on Now).
40. Equal: the count of each string in the built app's copy file equals one: no string of section 6 is typed in a second place.

## 8. Type, spacing and legibility over live weather

### Type

- One family: Inter, the variable font, shipped with the app. Figures are tabular (every digit the same width) so numbers do not shake when they change. No italics anywhere. All type is white or a share of white; the one colour is the light blue of chance of rain.
- Sizes are CSS px in the reference frame. On Desktop and iPad they are multiplied by the scale s of section 2. On iPhone they never go under the size given.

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

- The hero numeral shrinks to fit when the value has three characters before the degree sign ("103°", "-12°") so it never touches the readings. On iPhone it does not go under 88 px.
- Every piece of type carries one soft shadow: 1 px down, 14 px of blur, colour rgb(4, 6, 22) at 60%. It has no visible edge.
- R44: with the device's text size raised, every role except the hero numeral and the reading is multiplied by f = the device's base text size divided by 16 px, held between 1.0 and 1.3. Reason: past 1.3 the columns no longer fit. Fallback: none needed; f is clamped.

### Spacing

- Margins: 50 px on Desktop, 44 px on iPad, 20 px on iPhone, to the nearest type or control. Nothing but scene crosses a margin, with one named exception: the foot line of Places (R51).
- All gaps are multiples of 4 px. Blocks that share a row share a baseline. Blocks that share a column share a left edge.
- The column module. Every column of the hours, the days and the hour charts has the same four rows in the same order: label, picture, value, second line. Chance of rain is always the second line, under the temperature. A row with nothing in it stays empty at full height, so the rows of all columns line up.
- Columns in one set are the same width with the same gap. The gap between two neighbours never differs from another gap in the same set by more than 1 px.
- A set of columns placed over another set uses the same count or a clean half of it. Never six over seven.
- No tangents. Two parts either overlap by at least 12 px, on purpose, or keep at least 12 px apart. Type never touches a bright edge of an object: it is clear of it by 12 px or sits fully inside a calm zone.
- Test: at each of the three reference frames, on each of the 16 screens, the measured boxes show equal column widths, gaps within 1 px, shared baselines within 1 px, and no two boxes closer than 12 px unless listed as an intended overlap.

### Legibility over any sky

- The rule: every text block has a contrast of at least 4.5 to 1 against what is behind it, in every weather kind, at every hour, at every size. The weather is never dimmed as a whole to get there.
- Three means, used in this order. First, composition: each layout has calm dark zones (the upper left, the lower band, the sides of the Map) and the camera, the cloud deck and the horizon are set so that bright things do not sit in them. Second, a soft shade: where a kind is bright behind type (`sunny`, `hot`, `snow`, `blizzard`, `fog`, `haze`, `dust`), the scene itself darkens that zone, in the scene's own colour, with a fall-off so wide that no edge can be seen. Third, the shadow on the type.
- Never a hard box, a flat black panel or a grey bar. The glass panels (tab pill, chips, the Warning sheet, the search list) are glass objects with their own tint, and the same 4.5 to 1 holds for the type on them.
- MEASURED, by the contrast formula of the Web Content Accessibility Guidelines 2.1 (https://www.w3.org/TR/WCAG21/#dfn-contrast-ratio), worked for a grey ground: 4.5 to 1 needs the ground's relative luminance to be at most 0.183 under white type, 0.141 under 85% white, 0.115 under 76% white, 0.109 under 74% white and 0.099 under #9ad6ff. 0.183 is a mid grey of 119 out of 255. These are the limits the look work aims for.
- R45: the ground under a text block is judged by its bright end, the 95th percentile of luminance inside the block's box, not its mean. Reason: one bright cloud edge behind a word is what makes it unreadable.
- Test: for each of the 25 weather kinds on Now at the three reference frames (75 frames), and for the other 15 screens at the three frames at four hours (06:00, 12:00, 19:42, 23:00), the frame is drawn once with type hidden and once with type; for every text block, the contrast between the type's colour as drawn and the 95th percentile luminance of the ground in its box is at least 4.5 to 1. The same test runs on one frame in the middle of each move between two weather kinds.
- UNKNOWN: whether composition and the soft shade are enough in `blizzard`, `fog` and `snow` at noon on iPhone, where the type covers most of the frame. Phase 3 (the look sample) runs the test on those three with the interface over them. If it passes, nothing changes. If it fails, the named fallback is used for those kinds only: the scene's shade deepens until the test passes, and the picture's brightness in the type zones is given up before the type is.

## 9. Reach and comfort

### Keyboard

- Every action a pointer can take, a keyboard can take. Order on every screen: Back pill, tab pill, search field, then the content in reading order (left to right, top to bottom), then the bottom row, layer row or time bar.
- Tab moves between groups. Inside a group (tab pill, bottom row, layer row, hours, days, chips, cells, search rows) the arrow keys move and the group keeps one stop. Enter or Space acts. Escape goes Back, closes Search or closes the Warning sheet.
- Focus is a white ring 2 px thick, 2 px clear of the control, with the control's own corner shape. It shows only for keyboard use. It follows a control that travels (R05). It is never the browser's default ring.
- Each 3D control (an hour sculpture, a pillar, a chip, a storm cell, a dome, an instrument) has a real page control of the same size lying over it, so focus, names and taps come from the page and not from the 3D picture.
- When a screen opens, focus goes to its title. When a sheet or Search closes, focus returns to the control that opened it.
- Test: with a keyboard alone, starting on Now, a script reaches all 16 screens and the Sources page and returns, and the focus ring is inside the frame and unobscured at every stop.

### Names read aloud

A screen reader hears whole words, never the short forms: "64 degrees", "9 miles per hour", "29.92 inches of mercury", "71 percent", "11 PM Eastern", "9 miles"; "Under 1 mi" is read "under 1 mile".

| Part | Role | Name, with showcase values |
|---|---|---|
| showcase | picture | "Light rain over Denver" (`now.condition` over `place.name`) |
| hero block | text | "64 degrees. Light rain. Feels like 62. High 84, low 57." |
| each reading on Now | button | "Wind, 9 miles per hour from the west, gusts 17. Opens Wind." and the like |
| hours list or hour ring | list, opens Tonight | "Next hours"; items "8 PM, rain, 40 percent, 62 degrees" |
| hour ring, its value | value of the list | the hour shown: "Now, 7:42 PM" at rest; "Showing 11 PM" while the hours are turned |
| the word NOW, while the hours are turned | button | "Now. Returns to the weather now." |
| week row or week pillars | list | "This week"; items "Friday, sunny, high 86, low 58" |
| ribbon | picture | "Temperature tonight, from 64 degrees now to a low of 57 at 3 AM" |
| instrument, Wind | picture | "Wind compass: from the west, 9 miles per hour" |
| instrument, Humidity | picture | "Humidity: 71 percent" |
| instrument, Pressure | picture | "Barometer: 29.92 inches of mercury, steady" |
| instrument, Sun | picture | "Sun path: sunset at 8:30 PM, in 48 minutes" |
| instrument, Moon | picture | "Moon: waxing crescent, 21 percent lit" |
| map | picture | "Map of the United States, rain" (title and layer) |
| chip | button | "Seattle, 63 degrees, fog" |
| storm cell and storm chip | button | "Severe thunderstorm warning near Atlanta, until 11 PM Eastern. Opens Storm." |
| layer row | tabs | "Map layer"; "Rain, selected" |
| time bar | slider | "Map time"; value "Now" or "Friday 2 AM" |
| play control | button | "Play the next 24 hours" or "Pause" |
| storm sculpture | picture | "Thunderstorm, top at 50,000 feet, moving northeast at 25 miles per hour" |
| Warning sheet | dialog | "Severe thunderstorm warning" |
| search field | search box | "Search a city" |
| dome and its cell | button | "Denver, current place, 64 degrees, light rain, 7:42 PM. Opens Now." |
| the word "Sources" on Places | link | "Sources. Opens the sources page." |
| Sources page | page | "Sources"; each credit line is read as written |
| small icons and glyphs | none | hidden; the words beside them carry the meaning |

- A change of the place in view, and a new warning for it, are announced once, politely, after the current sentence: "Now showing Atlanta." and "Severe thunderstorm warning for Atlanta."
- Numbers that roll or play (the time bar, a value fading to a new one) are announced when they settle, not on every step.
- Test: the page's accessibility tree at each of the 16 screens and on the Sources page holds every name in this table and no control without a name.

### Touch and pointer

- Every control has a touch target of at least 44 x 44 px, at every size, whatever the size of the part that is drawn. A chip label 22 px tall, the clear button 18 px wide and a bottom-row word all have a 44 px target centred on them.
- Where two targets overlap, the tap goes to the control whose drawn centre is nearest. Two drawn parts of different controls are at least 8 px apart.
- Nothing depends on hover. Whatever hover shows on Desktop (a chip's note, the travelling label of R16) a tap or focus shows too.
- One finger has one meaning in each zone of Now on iPad and iPhone (R50): inside the ring's band a drag turns the hours; outside it a sideways swipe goes to the next or the previous saved place. A finger never turns the view; that is for a mouse or trackpad (R10). Neither the swipe nor the turning of the hours has a key of its own: the Places tab reaches every saved place, and Tonight gives every hour to the arrow keys. While the hours are turned the word NOW is a control of 44 x 44 px, it can be reached by Tab, and Enter or Space on it returns to now. When the hour shown changes, the new numeral and condition are announced once, after the point of light settles.
- Nothing needs two fingers or a path: the Map zooms by pinch, wheel, double tap and the plus and minus keys; the ribbon is read by drag, tap and arrow keys.
- Test: section 2's frame list, every control measured at 44 x 44 px or more.

### Reduced motion, the interface only

- The weather never stops; law M1 holds with reduced motion on. This part governs the interface alone.
- With the device's reduced motion setting on: moves between screens, places, sizes and layouts become fades of 1 beat with no travel; the Warning sheet and Search fade in; numbers change by a fade, never a roll; the Map does not play by itself and plays only when the play control is pressed; the view does not ease or drift after a drag; the opening is a 1-beat fade (section 11).
- Test: with the setting on, no interface part changes position between two frames except under the finger, and the motion test of law M1 still passes for the scene.

## 10. The review menu

- The review menu is for Brandon and the film. It is opened only by the address query `review=1`. There is no visible control, corner, gesture or key that opens it for a visitor. Test: without `review=1` the page holds no element of the menu, and no key or gesture adds one.
- It is a glass panel, 320 px wide at the right edge on Desktop and iPad, a sheet rising from the bottom on iPhone. R48: with `review=1` set, the backquote key hides and shows it, so a clean frame can be seen without changing the address.
- It sets nine things, and each is the address query of section 3 and nothing more, so any state made with the menu can be copied as an address.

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

- A change made in the menu is a move like any other (law M11): the weather turns, the layout travels, nothing jumps.
- The menu is never in a film frame or a picture sent to Brandon: `mode=capture` does not draw it even with `review=1`. Test: a capture frame with `review=1` equals the same frame without it.
- The menu's own type follows section 8 and its controls follow section 9.

## 11. The installed app

- Name under the icon: `Weather` (`app.shortName`). Planner's ruling, Dec 4, 2026. The name, the icon and the opening carry no maker's name and no line about how the app was made. Brandon, Nov 23, 2026: "Going forward on all these projects they should never say an AI agent built it".
- Icon: the app's own glass cloud, lit from the upper left, on a deep blue ground, with no words and no frame. It is a still frame of the real 3D cloud, not a drawing. R46: working ground colour #0b1f4a until `kit/04-LOOK.md` names the deep blue of the sky; that file wins. Sizes: 180 x 180, 192 x 192 and 512 x 512 px, plus a 512 x 512 px version with the cloud inside the centre 80% for devices that cut the icon to their own shape.
- Installed, the app is full screen: no address bar, no browser buttons. The scene runs under the status bar to the top edge and under the home bar to the bottom edge; type and controls keep to the insets (R02). The device's bar text is white.
- The app never shows an install button, banner or hint of its own.
- R47, the opening, first launch: 2 bars of the app's own clock, 8 beats, counted from the launch. Beat 1: the deep blue of the icon fills the frame, the glass cloud holds where the icon was, and the place and the temperature stand in type from the first frame when data is on hand. Numbers are never held back for the show. Beats 2 to 4: the blue opens into the sky of the hour, the water comes in under it, and the cloud becomes the showcase of the weather outside. Beats 5 to 8: its weather starts on beat 5, and the rest of the interface arrives, a quarter beat apart, in this order: condition, readings, hours, week, tab pill last. When the kind is `rainbow`, the bow is no part of what the cloud becomes in beats 2 to 4: it comes by its own arrival, `bow.shoot` (`kit/spec/MOTION.md`, 3.6), which launches on beat 7 and lands on beat 8. Wherever else the bow arrives, how it comes is given there too. This file owns the order of arrival; `kit/spec/MOTION.md` 9.3 owns the lengths. The film's part `opens` is this same opening, begun at the cue `opens:arrive`; when that is in the film is in `kit/spec/FILM.md` and `cut/cues.json`.
- The opening never waits for data. If no data has come by the end of beat 4 the cloud stays a cloud and the `first-open` state of section 5 holds until it does; the cloud then turns into the showcase over 2 beats.
- Later launches: 2 beats (cloud to showcase, interface with it). Coming back to the app within 30 minutes: no opening; the scene is simply at the present time. Any tap or key ends the opening at once and loses nothing.
- With reduced motion on, the opening is a 1-beat fade from the blue to Now. On a `rainbow` day the bow then comes as `kit/spec/MOTION.md` 3.6 gives it for reduced motion: a fade where it stands, with no run and no head, begun when the fade from the blue ends.
- The app opens on Now for the current place; with location off, on the place last in view; on a first open, on Denver, Colorado. An address that names another screen opens that screen, with the 2-beat opening.
- The shell of the app (scene, interface, fonts, the last stored data) opens with no connection; section 5 then applies.
- Test: opened at the manifest's start address in the iPhone frame with the display mode forced to standalone (a desktop browser cannot launch from a real home screen, and the log says so), the ground of the first frame, clear of the cloud and the type, is the icon's ground colour within 2 of 255 per channel; with data on hand the first frame holds the place and the temperature; the frame at the end of beat 8 equals Now; no frame between holds a browser bar, a blank frame or a spinner; the second launch reaches Now in 2 beats.

## 12. What the pictures get wrong or leave out

The pictures were approved for their look. Each line below is a place where the build follows this file and not the picture. None is a target. Row n of this table is settled point SPn. The whole list, SP1 to SP35, is in `kit/06-ASSETS.md`, Settled differences.

| No. | In the pictures | In the app |
|---|---|---|
| 1 | The four map layers do not register with each other; on iPad a city moves up to 23 px between layers. MEASURED by the planner, comparing the place of each city dot across iPad 9 to iPad 12 | one map; a city is at one point on every layer (test in section 4, the Map) |
| 2 | The wording of the warning is sample text | the weather service's own words, in the seven parts of screen 14 |
| 3 | iPhone 1 has no written sentence | stays so. Planner's ruling: the phone Now has no sentence |
| 4 | On the cloud layer pictures (screen 12) the storm heap over Georgia and the puffs over Colorado were added by the planner so the picture agrees with the numbers | cloud comes from the data; the picture agrees because the showcase data says so |
| 5 | iPhone 9 to iPhone 12 show a fixed view of the Mountain West with a chosen set of chips; Atlanta and its storm are off the picture | the view is live; chips follow R24; the storm is reached by a storm pointer (R25) or by panning |
| 6 | Desktop 15 lists Seaside, Oregon third | results are in order of population: Seattle, SeaTac, Seaside (California), Seal Beach, Searcy, Seagoville (Texas) |
| 7 | iPhone 16 shows four cells and leaves Seattle out | page 1 on iPhone is the first four in saved order: Denver, Nampa, Seattle, Atlanta (R33) |
| 8 | The hour charts on Wind, Humidity and Pressure label the first column "8 PM" and put the reading now under it | the first column is "NOW" and equals the reading (section 7, tests 9, 14, 18) |
| 9 | Short and long forms are mixed: "GUST" and "TOP GUST", "HAIL" and "LARGEST HAIL", "11 PM EDT" and "11:00 PM EDT", "Storms" and "Thunderstorms" | one canonical form and one short form, each in named places (section 6) |
| 10 | The Pressure pictures show "SEA LEVEL 1013 hPa" | not built: the unit list has no hPa (R19) |
| 11 | iPad 9 to iPad 12 leave out Los Angeles and Chicago | correct by the collision rule (R24); they return when there is room |
| 12 | iPhone 14 stops after SOURCE; no picture shows IMPACT, WHAT TO DO or IN THE PATH in full | the sheet scrolls through all seven parts (R30) |
| 13 | The iPhone pictures draw a status bar, a home bar and, on iPhone 15, a keyboard | the device draws them; the app draws them only with `chrome=1` (R01, R32) |
| 14 | On iPhone 1 the rows of the four readings are 23.5 px apart, too small to tap one by one | the four readings are one control (R14) |
| 15 | The wind chip on Desktop 11 and iPad 11 has no "Gusts 17"; the chips on iPhone 10 and iPhone 12 have no notes | notes follow one rule at every size (section 4, the Map) |
| 16 | Now labels the sun reading "SUNSET" while the page is called "Sun" | both stand: the label names the next sun event (R21), the page keeps its name |
| 17 | Now has four readings and no Moon | stays so; Moon is reached from the bottom row |
| 18 | No chance of rain on Now's week row | stays so; chance of rain by day is on This week |
| 19 | The tables the pictures were made from hold a sunset of 8:31 PM and a Denver cloud cover of 40 | the values on screen stand: 8:30 PM and 70%. The showcase data is corrected to match |
| 20 | No motion, no hover, pressed or focus look, no move between sizes | laws M1 to M11 of `kit/spec/MOTION.md`; sections 4 and 9 of this file |
| 21 | No picture of "Add", "Edit", "RECENT", the storm pointer, the warning line on Now, the travelling label, the Short and Glance layouts, or any state of section 5 | built from this file and proven by the tests of sections 2 to 9 |
| 22 | The date, place and weather look like a real evening | the showcase day is written by hand. It is never called real weather; on screen it carries the word "Showcase" (section 6, row 9), except in `capture` frames (the film, the loop, every unit still and unit clip). `kit/spec/DATA.md` 10.1 owns the rule |
| 23 | The Moon pictures read "16%" and MOONRISE "8:54 AM"; the Sun pictures read LAST LIGHT "9:02 PM" | the computed values stand: "21%", "10:45 AM", "9:03 PM" (`kit/spec/DATA.md`, the showcase day) |
| 24 | On iPad 1 the hour ring is an oval, about 4% taller than wide (MEASURED: it reads 359 by 372 px along its centre line) | built as a true circle of radius 183 px (section 4, screen 1) |
| 25 | No picture shows the word "Sources" on Places or the Sources page | built from this file (R51 and the Sources page in section 4) |

- Eight of the 15 pictures of the reading pages (iPad 4, iPad 6, iPad 7, iPad 8, iPhone 4, iPhone 5, iPhone 6, iPhone 8) were read for their words and numbers but not measured in full at full size. UNKNOWN: any position on those eight that section 4 does not give. Phase 4, when the first instrument is built, measures the pictures themselves. Where a measured position differs from section 4 by 4 px or less the picture wins; by more, section 4 stands and the difference is written in the status.

## 13. Not in this version

What the pictures or the earlier rounds show that version 1 does not build. One line each, with where it was seen. None is a target.

| No. | Not built in version 1 | Where it was seen | Why |
|---|---|---|---|
| 1 | The fact "SEA LEVEL" with a value in hPa | Desktop 6, iPad 6, iPhone 6 | the unit list has no hPa (R19; section 12, row 10) |
| 2 | Any unit but °F, mph, inHg, inches and miles, with heights in feet; no switch of units | no picture but those of row 1 | the unit list of `kit/spec/DATA.md` 11.1; one units module (section 6, rows 40 to 47) |
| 3 | An hour ring on the Desktop layout, the clock layout of an earlier round | the working picture `references/drafts/pictures/Weather App - The Clock in Every Weather - 4404x4579.jpg` | Desktop 1 is the approved layout: on Desktop the hours are the hours list. The ring is built for iPad and iPhone only |
| 4 | Air quality, and a page for the UV index | the approved glyphs `leaf` and `uv` | air quality is out of version 1 (`kit/spec/DATA.md` 2.3); `kit/spec/MOTION.md` builds the two glyphs and gives them no page |
| 5 | A place on any screen for fifteen of the 22 glyph names: `bolt`, `clock`, `compass`, `crystal`, `eye`, `hail`, `layers`, `leaf`, `moonrise`, `moonset`, `star`, `thermometer`, `umbrella`, `uv`, `warning` | `references/approved/icons/free/` | no approved screen shows them. They are built and move as `kit/spec/MOTION.md` section 5 gives, and have no place on a screen. The screens place seven glyph names: `search`, `pin`, `drop`, `gauge`, `sunset`, `sunrise`, `wind`. `clear-night`, used small on the Moon page, is a weather file and not a glyph |
| 6 | The spare rainbow piece | the working picture `references/drafts/pictures/Weather App - Free rainbow - 512x512.png` | a working picture, not a target; the bow on screen is the showcase's own |
| 7 | The app icon with a rainbow, and the home screen plate that shows it | the working pictures `references/drafts/pictures/Weather App - App Icon Cloud and Rainbow - 2048x2048.png` and `references/drafts/pictures/Weather App - Home Screen iPhone - 1179x2556.png` | the icon is a still frame of the build's own glass cloud (section 11) |
| 8 | A rainbow drawn in the far sky on Now | an earlier round's rule for where the bow stands; no approved picture shows one | the bow on screen is the showcase's own (section 4, screen 1). The note "Rainbow in the eastern sky." stays word for word |
| 9 | The rail, the rejected first direction A | named in the earlier rounds; no file in `references/drafts/` shows it | Desktop 1, iPad 1 and iPhone 1 are the approved layouts of Now. "Rail" names nothing that is built: the hours on Desktop Now are the hours list |
| 10 | The nine-hour dial and the phone crown | `references/drafts/layouts/V2-STYLE.md`, where they are kept as alternates only | the hour ring of twelve hours is the approved layout on iPad and iPhone |
| 11 | A control on the Storm page that steps to the next storm | no picture | R29: the page shows one storm; other storms are opened from the Map |
| 12 | Accounts, sign-in, and places kept anywhere but on the device | no picture | R35: places are stored on the device only |
| 13 | An install button, banner or hint | no picture | section 11: the app never shows one |
| 14 | Alaska, Hawaii and Puerto Rico on the Map | no picture; Desktop 9 to 12 show the lower 48 states | a place there gets its point values on every other screen (section 5; `kit/spec/DATA.md`, Outside the coverage); R23: the Map has no slab for them |
| 15 | A way to turn the hours on Desktop Now | no picture | Desktop Now has no ring; its hours are the hours list, which opens Tonight (screen 1) |
| 16 | A page for one day | no picture | R17: there is no page for one day; every day on Now opens This week |
