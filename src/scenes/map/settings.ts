// Named settings of the `map` stand-in stage. The figures marked MOTION are
// read off kit/spec/MOTION.md 12.7, which gives them no config key; the rest
// are starting numbers, none measured.

import type { Layout } from '../../core/config';
import { SCULPTURE_DEPTH_SHARE } from '../now/settings';
import { SCULPTURE_HEIGHT_SHARE as SHOWCASE_HEIGHT_SHARE } from '../rainbow/settings';

/**
 * The land's rim: the far points of the lower 48 the stand-in slab's box is sized and placed by, degrees, east and north positive, to
 * a hundredth of a degree (STATED from the map, not measured on the pictures): Cape Alava, Cape Mendocino, the Northwest Angle, Maine's north tip, West
 * Quoddy Head, Ballast Key, Texas' south tip and the border's west end at the Pacific. The box is the rectangle that holds the rim in
 * the slab's own turned frame: one rigid size on the three layouts (SP35), since the land is `camera.map.slabWidthM` coast to coast
 * on every one (the second reading, `LAND_ON_STAGE`); a layout only places it. The config's width is coast to coast, Cape Alava to
 * West Quoddy Head; Cape Mendocino stands west of Cape Alava in the turned frame, so the rim's rectangle is wider than coast to coast:
 * 3.161 by 1.389 m under the fields' projection (`LAND_LAY`; 3.213 by 1.401 m under D152's Albers) (MEASURED by `tests/map-slab.test.ts`). Until 7:03 PM MT on Dec 5, 2026 the box was the config's width with the
 * rim's shape (3.0 by 1.308 m) on a land each layout scaled; at the land's whole size that box leaves San Francisco's dot 20 px west
 * of it on Desktop and iPad and Miami's on its near edge.
 */
export const LAND_RIM_DEG: readonly { lat: number; lon: number }[] = [
  { lat: 48.16, lon: -124.73 },
  { lat: 40.44, lon: -124.41 },
  { lat: 49.38, lon: -95.15 },
  { lat: 47.46, lon: -69.22 },
  { lat: 44.81, lon: -66.95 },
  { lat: 24.52, lon: -81.96 },
  { lat: 25.84, lon: -97.39 },
  { lat: 32.53, lon: -117.12 },
];
/**
 * THE MAP'S OWN HEADING (kit/FAULTS.md 172; the lead's ruling of Dec 7, 2026, 1:51 AM MT): the compass direction the Map's
 * camera looks toward, degrees, one number under every kind and at every hour. kit/spec/MOTION.md 12.4 sets a kind's stored
 * heading for Now ("the Map and the Storm page have their own cameras (12.7, 12.8)"), and 12.7 draws the Map north up. The number
 * is the showcase set's own (`kinds.rainbow.headingDeg`), so no pixel of the showcase's Map moves by it. Looking down toward the
 * north-north-west, the sun's and the moon's mirror on the land never reaches the eye at these latitudes; with a kind's Now
 * heading it could (Hot's 108 at 13:00 burned 21.0% of the land's box near white). A fixed number cannot step.
 */
export const MAP_HEADING_DEG = 332;

/** The slab's thickness in metres: a near wall of 15 to 20 px on desktop (MOTION 12.7). It stands on the resting water's level. */
export const SLAB_THICK_M = 0.07;
/**
 * The stand-in box's turn about the vertical, degrees: FITTED, the turn at which the rectangle that holds the land's rim (`LAND_RIM_DEG`)
 * is smallest, to a tenth of a degree (`tests/map-slab.test.ts` holds it to that). It was -4, MOTION 12.7's "far edge falls to the right
 * by about 25 px in 400"; since the fit of D150 that fall is the land's own (the 49th parallel's curve under a conic), and a box turned -4
 * about a land turned the other way stood out past it at two corners. Fitted again on the fields' projection, Dec 6, 2026 (`LAND_LAY`).
 */
export const SLAB_TURN_DEG = -1.1;

/**
 * Where Denver stands on the slab: its share of the way from the west coast
 * to the east, and from the north edge to the south. With a depth of 0.47 of the width,
 * fitted to the rows of the slab's box on the desktop and iPad pictures
 * together; the two pictures do not agree on one slab closer than about 20 px.
 */
export const DENVER_ON_SLAB = { east: 0.34, south: 0.42 } as const;

/**
 * The slab's box in degrees (D71; the values' `source.values(address, worldMs, view)` asks the box the Map shows): the lower 48 states
 * edge to edge, east and north positive. The mainland's far points, to a hundredth of a degree: Cape Alava in the west, Ballast Key in
 * the south, West Quoddy Head in the east, the Northwest Angle in the north. STATED from the map, not measured on the pictures. The slab
 * is one rigid body, so the box is the same on the three layouts; what a layout shows is the camera's cut of it. The slab is a plain box,
 * even in longitude and latitude: a box of these four puts Denver 0.34 of the way east, as `DENVER_ON_SLAB` has it, and 0.39 south where
 * `DENVER_ON_SLAB` (fitted to the pictures) has 0.42; that gap is the country's builder's, with its projection.
 */
export const SLAB_BOX_DEG = { west: -124.73, south: 24.52, east: -66.95, north: 49.38 } as const;
/** The order of the four on the slab's object: `values.box` is a list of numbers (an object's value cannot be a record), in this order. */
export const SLAB_BOX_ORDER = ['west', 'south', 'east', 'north'] as const;

/** The column where Denver is seen on the reference frame, CSS px: read on iPhone (MOTION 12.7); on the others it follows from the slab's seen box. */
export const DENVER_SEEN_X: Readonly<Record<Layout, number | null>> = { desktop: null, ipad: null, iphone: 196 };

/**
 * The glass cloud over Denver: where it hangs, and its height and depth as shares of its width.
 * `CLOUD_HEIGHT_SHARE` is the picture's (the lead's order of Dec 6, 2026, 7:56 PM MT, item d). MEASURED on approved 09 with a 50 px
 * grid, about 6 px either way: the cloud is 205 by 120 CSS px on Desktop (0.585 as high as wide), 201 by 123 on iPad (0.61) and
 * 237 by 146 on iPhone (0.615); 0.6 is the three's mean to the second figure. It was 0.45, a starting number. One view cannot tell
 * height from depth: the picture's cloud is drawn as its face, so the share is given to the height and the depth stays (STATED).
 *
 * THE SEAT (kit/FAULTS.md 160; the lead's ruling of Dec 7, 2026, 1:33 AM MT, reading B; D324). The cloud hangs high over the land
 * and its rain falls a long way, as the pictures draw it: its middle `CLOUD_MID_OVER_LAND_M` over the land's top, over the point
 * `CLOUD_TOWARD_EYE_M` toward the eye of the spot the rest camera looks at. The two numbers are READ OFF APPROVED 09 and are the
 * same on the three layouts: the row of the patch of light under the cloud (its middle 51, 73 and 48 px under the frame's middle
 * row on Desktop, iPad and iPhone) gives the point of the land the fall lands on, and the cloud's own row over it gives the
 * height. ITS BOX IS THE SHOWCASE'S OWN, 0.60 m wide on the three layouts (`world.sculptureWidthM`; MOTION line 1410 and 12.15
 * `rigid-glass`: one real size, the law; the lead's ruling of Dec 7, 2026, 2:34 AM MT, the FIRST reading). So it is drawn 241.4,
 * 228.4 and 213.4 px wide where MOTION 12.7 reads 205, 202 and 239 off the pictures (+17.8%, +13.1%, -10.7%): a decision against
 * 12.7's widths by the road line 1410 names, which follows the pictures' foot rows and fall on all three layouts and not their
 * widths. No rigid cloud gives a picture's width and its fall: read over the kit's land the three pictures' clouds are 0.51, 0.53
 * and 0.67 m wide, and a 0.60 m cloud at 12.7's own 3.06 and 4.26 m lies in the land on Desktop and iPad (its under face 0.018 and
 * 0.052 m under the land's top; MEASURED, kit/sheets/stage.md 52). The camera stands 2.60, 3.76 and 2.50 m from the cloud's
 * middle. No camera number moved. From 1:33 to 2:34 AM MT the box was sized by its depth to keep the pictures' widths (0.510,
 * 0.530 and 0.673 m): three real sizes, which the law forbids. Before that the cloud stood on the rest camera's line of sight,
 * `sightM` from the camera, its under face 0.12 m over that point.
 */
/**
 * LAB ONLY, LOOK ONLY (the lead's D2081 item 2, "P3"; kit/spec/MOTION.md line 1146: "The showcase sculpture is seen smaller and
 * smaller and becomes the map's cloud over the place now on screen"; line 1450: "The glass cloud over Denver on the rain layer is
 * the showcase, 0.60 m wide"): THE SHOWCASE ITSELF STAYS AS THE MAP'S CLOUD. For the showcase's kind (`SHOWCASE_KIND`, ../settings), Denver's cloud is staged as the
 * showcase's own part in the showcase's own box (its height and depth the kind's on Now: `SHOWCASE_HEIGHT_SHARE` and `SHOWCASE_DEPTH_SHARE` under it, which are ../rainbow/settings' and ../now/settings' own), whole at `world.sculptureWidthM` and
 * not sized by the hour, so the pair carried (src/motion/travellers.ts, `showcase-to-map-cloud`) is one part at both ends and no
 * second body takes its place. The rainbow first; every other kind keeps the Map's own cloud. A first form.
 * `landReadsAs`: the part the land reads it as for the light and the rain's field it lays under Denver's cloud (./land.ts,
 * `landReads`), so the fall's light on the land is the Map's own. `underOverLandM`: its under face over the land's top, metres, BY
 * THE LAYOUT (the lead's D2093 item 4 b, "P3b": "raise the body so its under face clears Denver's dot and the fall shows", seated
 * to approved 09 within 3 px). One body of one real size hangs at a seat each layout places, as each layout places the land. On
 * approved 09 the cloud's foot stands 25.5, 25.6 and 2.6 px over the top of the dark ring of Denver's dot on Desktop, iPad and
 * iPhone (MEASURED off the rows of the dot's own column); at these seats the look's stands 24.8, 24.8 and 1.0 px over it. At 0.40 m
 * on all three the foot stood under the dot's top on Desktop and iPhone. It was 0.4, a starting number. `fallShare`: the height
 * of the fall's box under it as a share of that gap, by the layout, in place of `FALL_HEIGHT_SHARE` (the higher seat hides more of
 * the fall behind the body's foot: at the Map's own 0.31 and 0.27 the hairs ended 18 and 11 px under the foot where the picture's
 * stand 25 and 20 px strong and fade by 36; iPhone keeps 0.22, the picture tells no fall there). `lightWithinM`: how near its seat its middle is, toward the eye, where the land's
 * light under it begins, metres (./land.ts, `landReads`): about what is left of its way on the frame the names change hands. It was
 * 0.045 m of the whole way with the seat read by the layout; the body comes on one straight line, so its way toward the eye serves
 * every layout and the land's reading needs no layout (for the look's bytes).
 * `fallAsideM` (the lead's D2146 item 4, LOOK ONLY): how far to the side of the cloud's middle the fall's box stands, metres, by the layout
 * (under 0: to the left). On iPhone the cloud's middle stands over Denver's dot, so the fall's band (x 400 to 763 device px, MEASURED)
 * crossed the dot and the label's left end where the picture's fall is densest left of its dot (x 370 to 560). 0.1 m moved the band
 * 103 px; 0.13 m is the farthest left that keeps its left end under the cloud's own (x 268). The cloud's seat and size do not move.
 */
export { SHOWCASE_HEIGHT_SHARE, SCULPTURE_DEPTH_SHARE as SHOWCASE_DEPTH_SHARE };
export const MAP_SHOWCASE = { part: 'glass', parts: ['glass', 'glass-cloud'], landReadsAs: 'map-clouds', id: 'map.cloud.denver', underOverLandM: { desktop: 0.61, ipad: 0.545, iphone: 0.47 } as Readonly<Record<Layout, number>>, fallShare: { desktop: 0.4, ipad: 0.55, iphone: 0.62 } as Readonly<Record<Layout, number>>, lightWithinM: 0.02, fallAsideM: { desktop: 0, ipad: 0, iphone: -0.13 } as Readonly<Record<Layout, number>> } as const;
export const CLOUD_MID_OVER_LAND_M = 0.55;
export const CLOUD_TOWARD_EYE_M = 0.18;
export const CLOUD_HEIGHT_SHARE = 0.6;
export const CLOUD_DEPTH_SHARE = 0.5;

/**
 * THE MAP'S FALL HAS ITS OWN BOX (the lead's rulings of Dec 6, 2026, 8:10 PM and 8:27 PM MT; kit/spec/MOTION.md 8.2, Rain layer:
 * "Under each rain cloud, fine rain falls to the slab and makes a moving patch of blue-white light on the glass"). The world's rain
 * (the first of `FALL_PARTS`) stood in Now's box at the stage's middle, level 0 to 0.23 m: its foot and its patch were under the land's top
 * (MEASURED, Desktop, frame 600: no streak and no patch seen). On the Map it stands under Denver's cloud (`fallUnderCloud`, ./fall.ts):
 * its top the cloud's under face; its depth, its place toward the eye and its height: THE FALL'S BOX BY THE PICTURE, below.
 *   - `FALL_WIDTH_SHARE`: the fall's width as a share of the cloud's. MEASURED on approved 09: the streaks are 147 px under a cloud
 *     of 205 on Desktop (0.72) and 134 under 201 on iPad (0.67); no streak is told on iPhone. 0.74 is the look's number, the one the
 *     lead took as set: seen x 439 to 601 on Desktop against the picture's 450 to 597.
 *   - `FALL_FOOT_M`: the land's top where the fall lands, metres over the resting water. A STAND-IN NUMBER: the slab's flat top
 *     (`SLAB_THICK_M`), with none of the land's relief. It goes when the land hands its top's height at a point by its own function
 *     (ONE seam, asked of the lead: `landTopM(config, layout, x, z)`). MEASURED: a foot 0.04 and 0.08 m higher changed 723 differing
 *     px to 692 and 657 on Desktop, so the relief at Denver hides little.
 *   - `FALL_GAP_VALUE`: the word the rain's drawer reads for a rain boxed between a cloud and a floor (`RAIN.box` of
 *     src/world/weather/settings.ts; the Storm's curtain says it too). With it the rain keeps its streaks inside the box.
 * LEFT TO THE RAIN (asked through the lead): a boxed rain draws no patch of light on its floor, its streaks read faint over a
 * bright land, and `rainHeld` takes the first boxed rain alone.
 *   - `FALL_PARTS`: the parts that draw a fall of the world (src/scenes/now/world.ts, `WORLD_FALLING`): the rain, the snow (the
 *     kinds snow and blizzard) and the sleet (the kind ice). Each stands in this box on the Map and says the carry's word (the
 *     lead's word of Dec 7, 2026, 9:10 AM MT, fault 184: "`FALL_PART` becomes a list"). The snow and the sleet stood in Now's box
 *     on the Map until then. The gap's word is read by the rain's drawer alone; the others carry it unread.
 *   - `FALL_DRIVEN_VALUE`: the word by which a fall tells its wind and so is driven through the air: the blizzard's snow
 *     (src/scenes/blizzard/index.ts, `inAir`). On the Map it stands in this box as the others do and says the carry's word
 *     (the lead's word of Dec 8, 2026, 8:29 AM MT: the Map's driven fall travels by the model's scale); the rain's drawer
 *     draws it there as flecks born at the box's top that land on its floor (src/world/weather/parts.ts, `RAIN.box.share`).
 *     Its frame keeps the kind's air (`mapAir`, ./fall.ts). It was A CASE LEFT until then: boxed before the drawer knew the
 *     box, it was one narrow column of flecks from the frame's top through Denver's cloud (SEEN on Desktop, frame 600).
 */
export const FALL_PARTS: readonly string[] = ['rain', 'snow', 'ice-fall'];
export const FALL_DRIVEN_VALUE = 'windMph';
export const FALL_WIDTH_SHARE = 0.74;
export const FALL_FOOT_M = SLAB_THICK_M;
export const FALL_GAP_VALUE = 'gapM';
/**
 * THE FALL'S BOX BY THE PICTURE (the lead's rulings of Dec 7, 2026, 5:56 PM and 7:13 PM MT, on the rain's lab sheets beside
 * approved 09; the numbers are the ruled ones). Until then the box was as deep as the cloud (`CLOUD_DEPTH_SHARE`, 0.30 m), stood
 * under the cloud's middle and ran from the under face to the land's top (0.37 m).
 *   - `FALL_DEPTH_M`: the depth the drops are born across, metres (the rain reads the fall's own box where it is less deep
 *     than its share under the cloud, src/world/weather/setup.ts).
 *   - `FALL_TOWARD_EYE_M`: the box's middle stands this far toward the eye of the cloud's middle, metres: the drops are born about
 *     the fall's own place. It must stay under half of `FALL_DEPTH_M`: the rain finds the cloud a fall hangs from by the cloud's
 *     middle standing over the fall's box (`rainHeld`); tests/stage-boxes-seen.test.ts pins it.
 *   - `FALL_HEIGHT_SHARE`: the box's height as a share of the gap from the cloud's under face to the land's top (`FALL_FOOT_M`), by
 *     layout: the top stays at the under face and the floor rises, so the fall ends in the air over the land. 0.1147, 0.0999 and
 *     0.0814 m: each over twice the shortest run the rain draws in a box (`RAIN.box.run[0]`, 0.04 m by the rain's head; a stroke
 *     must be seen to travel, tests/rain-box.test.ts). iPhone's 0.22 is the lead's ruling of 7:34 PM MT for that; its last
 *     number is ruled after the rain's trial.
 *   - `MAP_WIND_MPH`: THE MAP'S AIR IS STILL, so what falls under its cloud is plumb (kit/spec/MOTION.md 8.2, line 1060: "Rain under a
 *     cloud falls as `drops` in 4.4"; approved 09 shows it plumb). It is the Map's air's number, not the fall's: the rain leans by
 *     the frame's air and by no word of its object (law M7, its law on Now), so the Map's frame says the wind's speed still and
 *     keeps the kind's direction and gusts (`mapAir`, ./fall.ts). Across a move the number eases, and the lean with it.
 *     WHO READS THE FRAME'S WIND (tests/stage-map-air.test.ts holds the list and fails on a new reader): the rain's lean and the
 *     snow's lean (the falls); the smoke's embers, by the direction alone, which stays; the plates and the small icons, which the Map
 *     does not stage. A DRIVEN fall (`FALL_DRIVEN_VALUE`, the blizzard) travels by the frame's wind: its frame keeps the kind's air.
 * THE LIMIT ON THE PLACE TOWARD THE EYE: a shift over half the box's depth loses the cloud (`rainHeld`); move neither number alone.
 * The snow and the sleet stand in the same box and the same air (`FALL_PARTS`, fault 184: one box for what falls on the Map).
 */
export const FALL_DEPTH_M = 0.075;
export const FALL_TOWARD_EYE_M = 0.03;
export const FALL_HEIGHT_SHARE: Readonly<Record<Layout, number>> = { desktop: 0.31, ipad: 0.27, iphone: 0.22 };
export const MAP_WIND_MPH = 0;
/**
 * THE FALL'S WORD FOR THE CARRY (the lead's order of Dec 7, 2026, 1:00 AM MT, THE FALL (c)): a share from 0 to 1 on the world's
 * rain beside `FALL_GAP_VALUE`, read by the rain's drawer under `RAIN.box`. 0 (`FALL_OPEN`): the open rain; 1 (`FALL_BOXED`): the
 * Map's boxed rain; between, every drop stands at the mix of its two places. The stage says 0 wherever the world's rain is staged
 * open and 1 on the Map; the rain is ONE object under one id on both screens, so the mover's fold eases the number through Now to
 * the Map and back by the travelling cloud's own share (`swell` over the move's whole length), with no step. The gap's word is the
 * Map's side's alone: in the fold it is no number until the words change hands, and the gap is then the box's own height.
 */
export const FALL_BOXED_VALUE = 'boxed';
export const FALL_OPEN = 0;
export const FALL_BOXED = 1;
/**
 * THE OPEN FALL KEPT ACROSS ITS BOX (the lead's rulings of Dec 8, 2026, 3:57 and 4:32 AM MT on Tornado's fall, "the open rain
 * reads that box"; the word settled with the rain's seat, 4:30 AM MT): a share from 0 to 1 on a fall of the world, read by the
 * rain's drawer. 1 (`FALL_SPANNED`): an OPEN rain whose drops are kept to its box's width and depth about its own place, so it
 * still lands on the sea with its rings and keeps its row's density (Tornado's, src/scenes/tornado). 0 (`FALL_UNSPANNED`): every
 * other fall, and every fall on the Map, where the box is the Map's and the rain is boxed whole. Said on every fall, as the
 * carry's word is, so the mover's fold has the number on both sides of a move and eases it.
 */
export const FALL_SPANNED_VALUE = 'spanned';
export const FALL_UNSPANNED = 0;
export const FALL_SPANNED = 1;

/**
 * The storm cells (SCREENS section 4: one over each warned storm), named stand-ins. Each stands over its storm's own point on the slab,
 * which the values tell (`STORM_PLACE_VALUES`), and carries `placed` true; a storm whose place the values do not tell has no cell (such
 * a storm stood in a row east of Denver's cloud, which on a day of many storms ran past the slab's east edge: the lead's find on
 * recorded day two, Dec 5, 2026, 5:26 PM MT), and with no values there is no storm and no cell. A cell is as wide as this share of the
 * sculpture's own width. They are the Rain layer's alone (`CELL_LAYERS`): the approved
 * pictures 10, 11 and 12 have no storm cell on Temperature, Wind or Cloud.
 *
 * The cell's size and place are the pictures' (the lead's ruling 3 b of Dec 6, 2026, 8:43 AM MT; starting numbers until then: 0.6 of
 * the cloud's width, 0.9 of that tall, as deep as wide). MEASURED with a grid on approved Desktop 09 and iPad 09 at full size, about
 * 4 px either way: the storm's cloud is 245 px wide on both and 92 (Desktop) and 100 px (iPad) tall as seen, and its middle stands 36
 * px left of and 56 px above Atlanta's dot on Desktop (925, 446 against 961, 502), 45 and 53 on iPad (842, 482 against 887, 535).
 * FITTED on the two through the config's cameras, one make for both (rigid glass, SP35):
 *   - THE SEAT (kit/FAULTS.md 160; the lead's ruling of Dec 7, 2026, 1:33 AM MT, item 3): the cell stands ON THE LAND, its middle
 *     `CELL_MID_OVER_LAND_M` straight over the point `CELL_LEFT_M` toward the stage's left of its storm's point. Until then it was
 *     raised on the rest camera's line of sight and stood 0.315 m over that point, a fit made on the stand-in's box: the land's
 *     body, which stands on the foot of its box and leans back, was drawn 23 px over the picture's top on Desktop and touched
 *     Chicago's label (MEASURED on the still: rows 380 to 478 against the picture's 403 to 491), so it hangs 0.10 m lower;
 *   - `CELL_WIDTH_SHARE`: 245 px is 0.657 m on Desktop and 0.675 m on iPad where the cell hangs, so 1.11 of the sculpture's own
 *     width (0.666 m: 248 and 242 px seen);
 *   - `CELL_LEFT_M`: a body straight over a point right of the camera's axis is seen up and to the RIGHT of it, and the pictures
 *     draw the cloud up and to the LEFT of its dot, so the cell hangs over the point of the land this far toward the stage's left
 *     (west on the frame) of its storm's point. ONE storm is all the pictures show, so whether every storm's cloud stands so is
 *     not known;
 *   - `CELL_HEIGHT_SHARE` was the cloud's own until Dec 6, 2026, 9 PM MT (0.45: the cell is its relative); the cloud's moved to the
 *     picture's 0.6 then and the cell keeps the 0.45 its fit was made with. `CELL_DEPTH_SHARE` is what then
 *     gives a round body that fills the box the height seen under the camera's pitch (0.39 of its width, the two pictures' mean).
 *     One view cannot tell height from depth: the split is STATED. Until Dec 6, 2026, 9:24 AM MT the STAND-IN did not show that
 *     height: it drew a round part flat on its box's upright plane (`SLAB_SHARE` of src/world/standin), seen about 52 px tall on
 *     Desktop and 49 on iPad under the Map's 60 degrees where the pictures' cloud is 92 and 100 (MEASURED on the stills). By the
 *     lead's word of that hour the part `storm-cells` keeps its depth in the stand-in's drawer (`FLAT_PARTS` there), and no other
 *     part's drawing changed; the heights it is drawn at since are in kit/sheets/stage.md, section 37.
 */
export const CELL_LAYERS: readonly string[] = ['rain'];

/** The layers Denver's glass cloud stands on: the approved pictures 10, 11 and 12 (Temperature, Wind, Cloud) have no glass cloud over Denver (SEEN). */
export const CLOUD_LAYERS: readonly string[] = ['rain'];

/**
 * THE CLOUD OVER THE PLACE BY THE HOUR (./hour.ts; the lead's ruling D577; the data's names of Dec 11, 2026): `share` and `rate`
 * are the values read (the share of the sky covered, 0 to 1; the rate of rain, inches an hour). `clearUnder`: a share under it,
 * with no rain, is a clear sky and no cloud is staged. `leastSize`: the cloud's size, a share of its full box, at no cover (it is
 * the full box at a whole cover). `rainShare`: the cover an hour that rains has at least. `rain`: the rain staged where the
 * kind in view holds none and the hour rains (the rain kind's own id, part and unit). Working numbers of a first form, no
 * picture's: no approved picture shows the Map at another hour.
 */
export const CLOUD_BY_HOUR = { share: 'map.cloud_share', rate: 'map.rain_rate', clearUnder: 0.125, leastSize: 0.45, rainShare: 0.5, rain: { id: 'world.rain', part: 'rain', unit: 'rain' } } as const;
export const CELL_WIDTH_SHARE = 1.11;
export const CELL_HEIGHT_SHARE = 0.45;
export const CELL_DEPTH_SHARE = 0.37;
/** How high the cell's middle hangs over the land's top, metres (see the note over `CELL_LAYERS`). */
export const CELL_MID_OVER_LAND_M = 0.215;
/** How far toward the stage's left of its storm's point the cell hangs, metres (see the note over `CELL_LAYERS`). */
export const CELL_LEFT_M = 0.135;

/**
 * Denver's own point in degrees, east and north positive (the first place, `src/scenes/settings.ts`). The land's projection is
 * placed by it: `LAND_ON_STAGE` says where Denver stands on each layout's stage.
 */
export const DENVER_DEG = { lat: 39.7392, lon: -104.9903 } as const;

/** The widths a view can have, in degrees of longitude (kit/spec/SCREENS.md, R23: 3 to 62 degrees wide). The spec gives them no config key. */
export const VIEW_WIDTH_DEG = { least: 3, most: 62 } as const;

/**
 * The width of the opening view of each layout, in degrees of longitude: the width `address.view` would name for the rest camera of
 * MOTION 12.7. Desktop and iPad open on the lower 48 states, R23's widest view; iPhone opens on the region round the place:
 * MEASURED on the stage's own frame (the lead's yes of Dec 6, 2026, 1:59 PM MT, fault 129 c), the frame's middle row meets its
 * left side over -117.12 and its right side over -93.71 on the slab's top face (`mapSeenBox`, ./chips.ts), 23.41 degrees, in
 * the hundredths an address holds. It was 26, worked from `camera.map` across Denver's row and never measured.
 * tests/map-seen.test.ts holds the number to the frame. A view half as wide stands the camera half as far along the same line of sight.
 */
export const REST_VIEW_WIDTH_DEG: Readonly<Record<Layout, number>> = { desktop: 62, ipad: 62, iphone: 23.41 };
/**
 * The land's room on the iPhone reference frame (`shortPhone`, ./chips.ts; the keeper's line, Dec 12, 2026), rows of the 393 x 852
 * frame: `topPx` the row of the land's far edge under the legend, `footPx` the row of its near tip over the layer row. MEASURED by
 * eye on the head's own iPhone Map picture (1179 x 2556, the showcase's Denver): far edge 293, Texas' tip 678; approved iPhone 09
 * holds the same land. `leastShare`: the land is never smaller than this share of its reference size (at 393 x 640 the share is 0.45).
 */
export const SHORT_PHONE_LAND = { topPx: 293, footPx: 678, leastShare: 0.4 } as const;
/**
 * THE WHOLE LAND ON A SHORT PHONE (`wholeLand`, ./chips.ts; the stage's line, Dec 12, 2026, the lead's yes of 5:27 PM MT as a first
 * form). `fromShare`: the short phone's share (`shortPhone`) under which the opening view begins to turn from Denver's region to the
 * whole land; MEASURED on main 08267f0e, the share at which Cape Alava comes inside the frame's left side (393 x 760, share 0.76: 20 px
 * inside). `atShare`: the share at and under which the land stands whole and centred; 393 x 660 (a phone's browser with its bars
 * shown) is 0.501, 375 x 667 is 0.519, 390 x 664 is 0.512. `marginPx`: the water left beside each coast, px of the reference frame.
 * `leastShare`: the whole land is never smaller than this share of its reference size (320 px wide asks 0.325). `turns`: the turns of
 * the fit, which finds the camera's distance and its place east of Denver together (each changes the other's answer by the lens'
 * depth); at 6 the coasts stand within a hundredth of a px of their margins (tests/stage-map-short-whole.test.ts).
 */
export const SHORT_PHONE_WHOLE = { fromShare: 0.75, atShare: 0.53, marginPx: 12, leastShare: 0.3, turns: 6 } as const;
/**
 * The land's room on a Short frame (`shortFrame`, ./chips.ts; the keeper's line, Dec 12, 2026), px of the frame: `topPx` under the
 * legend's words at the frame's top right (MEASURED on the head's Short Map picture at 852 x 393: LIGHT and HEAVY end at row 68),
 * `footPx` over the frame's foot. `fill`: the share of the room's width the land's box takes, the rest left to the chips that stand
 * beside the coasts (the share every Short hero takes of its room, `SHORT_ROOM.fill`). `leastShare`: the land is never smaller than
 * this share of its fitted size (at 667 x 375 the share is 0.62; at the narrowest Short frame, 560 px, 0.5).
 */
export const SHORT_FRAME_LAND = { topPx: 84, footPx: 12, fill: 0.86, leastShare: 0.5 } as const;
/**
 * The opening view's seat (`mapViewAsked`, ./chips.ts). `SEAT_SAME_DEG`: a place this near Denver in latitude and in longitude is
 * Denver, and the camera is the rest camera as the pictures have it. `VIEW_TEXT_STEPS`: the steps to a degree in a view's text, the
 * hundredths an address holds.
 */
export const SEAT_SAME_DEG = 0.05;
/**
 * Where the opening view holds the whole land (Desktop, iPad): the share of the way from Denver to the place in view that the view's
 * middle goes. A starting number, worked on the three sizes' frames (Dec 11, 2026): at 0.3 New York on iPad puts San Diego off the
 * frame's left side; at 0.2 it stands 35 px inside, and Miami comes 120 px inward and 52 px up on Desktop, clear of the hour bar.
 */
export const SEAT_WIDE_SHARE = 0.2;
/**
 * Where the opening view is narrower than the land (iPhone): how the seat stands off the place in view so the page's type is clear of
 * the land (the lead's order of 4:04 PM MT, Dec 11, 2026). `northShare`: the share of the land north of the place (to the slab's
 * north side) that the view's middle goes north of it. `widerPerDeg`: the degrees the view is wider for each degree it went.
 * Starting numbers, worked on iPhone's frame (393 by 852) for Miami: at 0.35 and 0.8 the view is `34.03,-80.19,30.02`, Miami stands
 * at row 521, the land's highest point in frame (Maine) at row 278 where the legend's foot is near row 256, and a point 3.5 degrees
 * south of Miami at row 566, over the layer tabs near row 600. At Denver's rest the land's top is at row 293.
 */
export const SEAT_NARROW = { northShare: 0.35, widerPerDeg: 0.8 } as const;
export const VIEW_TEXT_STEPS = 100;

/** The land's two far points east and west, degrees (Cape Alava and West Quoddy Head): the span the land's width on the stage is told by. */
export const LAND_COASTS_DEG = { west: { lat: 48.16, lon: -124.73 }, east: { lat: 44.81, lon: -66.95 } } as const;

/**
 * HOW THE LAND LIES ON THE SLAB, the numbers stated once, in plain numbers, for the land's builder, the fields, the dots and the cells
 * (the lead's ruling of Dec 6, 2026, 8:02 AM MT, D287 N1: ONE function, `mapGround` of `./chips.ts`).
 *
 * The projection is the fields' own: Lambert's conformal conic on a sphere, one standard parallel, by the fields' `meta.json`
 * (`grid.projection` "lambert_conformal", `standardParallel` 38.5, `centralLongitude` -97.5; `tests/map-cities.test.ts` holds these two
 * numbers to the shipped file). A field's cell lies on its own place and no field is sampled a second time. The land is baked in that
 * grid, plain, with no squash and no turn; this lays it:
 *
 *   1. the point in the grid's plane (`gridPlane` of `./chips.ts`: east and north of 38.5 N, 97.5 W on a sphere of radius 1, so the
 *      fields' metres over their `earthRadiusMetres`), taken from Denver's own point and scaled so that the land is `camera.map.slabWidthM` from
 *      coast to coast along the grid's east (`LAND_COASTS_DEG`);
 *   2. turned `gridTurnDeg` in the grid's plane (a turn that takes the grid's east toward its north is above zero);
 *   3. squashed to `depthShare` along what is then north to south (the pictures draw the land shallower than the earth has it);
 *   4. turned `stageTurnDeg` about the upright on the stage;
 *   5. placed: Denver stands `denverX` east and `denverZ` toward the camera of the origin under the cloud, each over the layout's
 *      `widthShare` (the second reading: the land is whole and rigid, the config's width on every layout, SP35, and the camera stands
 *      `sightM` over the share from it, so the picture draws it at the share).
 *
 * So a cell of the fields is a parallelogram on the slab, the squash running along a line about 8 degrees off the grid's north.
 *
 * FITTED, Dec 6, 2026, 8:00 AM MT (it replaces D152's Albers, which could not carry the fields without a second sampling): the chips'
 * dots read by machine on approved Desktop 09, iPad 09 and iPhone 09 (the white discs' centres, about 0.5 px; the table is in
 * `tests/map-cities.test.ts`), least squares through the config's cameras with `camera.map.pitchDeg` at 60. Desktop and iPad together
 * give the two turns and the depth share; each layout its own share and place. Atlanta is left out (its dot is the storm's). On iPhone
 * the three dots stand nearly on one meridian, so the land's south tip (the Rio Grande's mouth, 25.95, -97.15, at about 346, 691 by
 * MOTION 12.7 and D287's D3) is given `TIP_WEIGHT` of a dot's weight: the highest, to a hundredth, that leaves all 22 dots within 6 px.
 * Worst: 5.4 px on Desktop and 4.0 on iPad (Miami on both), 6.0 on iPhone (Denver, 5.96); the tip lands 24 px off.
 * With the fields' Lambert and a turn after the squash alone the fit misses (worst 19.4, 10.8, 1.3; 15 of 22 over 6 px).
 */
export const LAND_LAY = {
  standardParallelDeg: 38.5,
  centralLongitudeDeg: -97.5,
  gridTurnDeg: -8.16,
  depthShare: 0.7302,
  stageTurnDeg: 5.43,
  layouts: {
    desktop: { widthShare: 0.9666, denverX: 0.0359, denverZ: 0.031 },
    ipad: { widthShare: 0.9838, denverX: 0.032, denverZ: 0.077 },
    iphone: { widthShare: 0.7266, denverX: 0.0168, denverZ: 0.0396 },
  },
} as const;
/** The weight of the land's south tip in iPhone's fit, as a share of a dot's (see `LAND_LAY`). */
export const TIP_WEIGHT = 0.14;
/**
 * Per layout: the land's width coast to coast as a share of `camera.map.slabWidthM` as the picture draws it at the cloud's scale, and
 * where Denver stands at that scale. `LAND_LAY.layouts` under the name the stage has used since the second reading (the lead's order
 * of Dec 5, 2026, 7:03 PM MT): the camera stands `sightM` over this share from the land; Denver's cloud is its own size at its own seat
 * (`CLOUD_MID_OVER_LAND_M`). On iPhone the land is drawn smaller than its cloud's scale gives the slab (D149).
 */
export const LAND_ON_STAGE: Readonly<Record<Layout, { widthShare: number; denverX: number; denverZ: number }>> = LAND_LAY.layouts;

/** How near a depth may come to the camera's own plane before a point is not projected at all, metres. */
export const LEAST_DEPTH_M = 0.001;

/**
 * Where the eleven anchor cities are (kit/spec/DATA.md 7.6), by the values' ids, degrees, east and north positive, to a hundredth of a
 * degree (about 0.3 px on the widest view). The stage's own points: the data gives every other city its `city[<id>].lat` and
 * `city[<id>].lon` and keeps an anchor on this table (src/data/load.ts: the place list's point for a city is the middle of its land
 * and water, and these dots are fitted to the approved maps); a value wins over this table where one is given.
 */
export const ANCHOR_POINTS_DEG: Readonly<Record<string, { lat: number; lon: number }>> = {
  'denver-co': { lat: DENVER_DEG.lat, lon: DENVER_DEG.lon },
  'atlanta-ga': { lat: 33.75, lon: -84.39 },
  'phoenix-az': { lat: 33.45, lon: -112.07 },
  'chicago-il': { lat: 41.88, lon: -87.63 },
  'new-york-ny': { lat: 40.71, lon: -74.01 },
  'seattle-wa': { lat: 47.61, lon: -122.33 },
  'miami-fl': { lat: 25.76, lon: -80.19 },
  'dallas-tx': { lat: 32.78, lon: -96.8 },
  'los-angeles-ca': { lat: 34.05, lon: -118.24 },
  'san-francisco-ca': { lat: 37.77, lon: -122.42 },
  'minneapolis-mn': { lat: 44.98, lon: -93.27 },
};

/**
 * The storm's own place in the values (the lead's ruling B, Dec 5, 2026, 5:58 PM MT; names given to the values' builder the same hour):
 * `storm[<id>].lat` and `storm[<id>].lon`, degrees, east and north positive, and `storm[<id>].city`, the id of the city whose chip
 * carries the storm's words. A storm's cell stands at its lat and lon when both are finite numbers (`values.told` true), and nowhere
 * when they are not. The same three with no id (`storm.city`, `storm.lat`, `storm.lon`) are the storm in view: that city's chip is
 * anchored on the storm's point, the lilac dot on its leader (`mapCityDeg`; the lead's D150), and the close-up's spot on the Map
 * stands there (`src/scenes/closeup.ts`). No table stands in for a storm's place: the one that did (`STORM_POINTS_DEG`, Atlanta's
 * point read off approved Desktop 09 and iPad 09) went when the values gave the place (Dec 6, 2026).
 */
export const STORM_PLACE_VALUES = { city: 'city', lat: 'lat', lon: 'lon' } as const;

/**
 * The layer whose pictures' rectangle the land's pictures cover (public/land/land.json, `rectangle`: "the rectangle of the map's
 * field pictures", half a cell beyond the grid's first and last points): one of the Map's three field layers, which share it.
 */
export const LAND_PICTURES_LAYER = 'temp';

/**
 * Beats: how long a live page must stand at rest (no move), by the motion's own time, before the land's files are asked for ahead
 * of the Map (`MapLandGiven.ahead`, ./land.ts; the lead's ruling of Dec 6, 2026: "after Now's first frame, only while idle, never
 * in a move"). 1: a second of rest live, on any screen. Until Dec 6, 2026, 3:36 PM MT this was 60 frames in a row
 * (`LAND_AHEAD_REST_FRAMES`): a second at 60 frames a second, but on a slow screen never reached (kit/FAULTS.md 128: 3, 15
 * and 36 frames at rest counted in 20, 60 and 120 s on Now at iPhone's size, the read ahead not begun). The first frame at rest
 * begins the count and cannot end it: the first frame's own reads go first.
 */
export const LAND_AHEAD_REST_BEATS = 1;
/**
 * THE MAP'S LIGHT, the step of the instant handed to the land, ms. The land lays its light anew wherever the place under the
 * sun differs; live the instant differs every frame. In a second the sun goes 0.004 degrees over the Earth (360 in a day),
 * about a 200th of a texel of the land's light picture (a texel there is about 0.8 degrees of the sun's height), so a step
 * of one second is not seen and the land lays its light once a second, not once a frame. An instant held at a whole second
 * (the showcase's moment, held through the film by D50) is not moved by it.
 */
export const UNDER_SUN_STEP_MS = 1000;

/**
 * WHAT STANDS ON THE MAP'S LAND AND GOES BY IT (kit/FAULTS.md 132; the lead's order of Dec 6, 2026, 1:32 PM MT, item 7: "The
 * cells and Denver's cloud ride the slab: they come with it, not before it"): the Map's own objects of these parts. Where the
 * land is late and rising, they form by the share of it that is there (./land.ts, `ridingAt`).
 */
export const RIDES_THE_SLAB = { unit: 'map', parts: ['map-clouds', 'storm-cells', 'map-cloud-banks'] } as const;
/**
 * THE SHARE OF THE LAND'S RISE FROM WHICH ITS RIDERS ARE DRAWN (the lead's ruling of Dec 6, 2026, 4:31 PM MT, on the strip of
 * the late land: "the cells' stand-in boxes float over the water at 0.3 ... do not draw them until the land at their place is
 * over the water (the rise's share is enough)"). Measured on that strip, Desktop and iPhone: no land is seen over the water at
 * a share of 0.36 and of 0.28, the whole country stands low over it at 0.53 and at 0.50. Under this share a rider is not
 * drawn; from it the rider forms over the rest of the rise, so it is whole when the land is.
 */
export const RIDERS_FROM_SHARE = 0.55;
/** The part of the Map's slab: the land's hearer knows by it whether a frame holds the slab (./land.ts, `ahead`). */
export const SLAB_PART = 'map-slab';
/**
 * THE MAP'S FALL GOES BY DENVER'S CLOUD (kit/FAULTS.md 146; the lead's order of Dec 6, 2026, 6:31 PM MT and rulings of 6:46 PM
 * MT; ./fall.ts). No number of its own stands here: the birth is `weatherBorn` of the riders' form at the share above, the
 * length a moment is kept is the fall's own hold (`FALL_HELD_BEATS`, ../settings.ts), and the rise is the motion's own for late
 * objects. What the hearer REMEMBERS for it, and nothing else, is two moments in motion bars, each read off the frame it
 * heard and never off a clock on the wall:
 *   - THE FIRST LATE WORD'S MOMENT (`stopped.atBars` of `FallHeard`): the bars of the frame in which a land that was whole,
 *     or not yet heard over a fall in the air, first said a share under the birth. The fall's stop counts in beats from it.
 *     In a move onto the Map it is moved on, frame by frame, for as long as the frame drawn still shows the fall of the screen
 *     left (the mover's fold hands the stop on only when the words change hands): the stop begins where the eye sees it.
 *   - THE BIRTH'S MOMENT (`started.atBars`): the bars of the frame in which the riders' weather was born. The fall's
 *     beginning counts in beats from it, so the first drops land their fall's time later, also once the land is whole.
 * Each is dropped `FALL_HELD_BEATS` after it, when a frame with no slab is drawn (the Map is left), and when a frame's bars
 * are under it. A hearer that never heard a share under 1 holds neither (tests/map-fall-cloud.test.ts).
 */
/**
 * Bars a late land takes to come under reduced motion: none (the lead's word of Dec 6, 2026, 2:28 PM MT: "0 bars under reduced
 * motion"; law M10, kit/spec/MOTION.md 2.5: nothing slides). Otherwise it is the motion's own length for late objects.
 */
export const LAND_COME_BARS_REDUCED = 0;

/**
 * THE HURRICANE ON THE MAP, a first form (Dec 11, 2026; Brandon's order of that day: the missing parts first, each as a first form
 * that runs). With the kind `hurricane` in view the Map showed a rain cloud over Denver and nothing of the storm. Now the glass spiral
 * of Now's hurricane (the part `hurricane-spiral`, src/world/glass/hurricane.ts) is staged over the kind's own place, laid flat over
 * the land (`turnDeg`, about x), `midOverLandM` over the land's top, `widthShare` of the showcase sculpture's width wide, and the kind's
 * rain falls under it. The place is Miami (kit/spec/DATA.md 10: "Each kind is a full set of the files in 10.3 for Denver alone (Miami
 * for `hurricane`)"), at the anchor's own point (`ANCHOR_POINTS_DEG`). Every number here is a starting number set by eye on one still
 * a layout; none is read off an approved picture (no approved Map shows a hurricane).
 */
export const HURRICANE: { kind: string; place: string; over: { lat: number; lon: number }; midOverLandM: number; widthShare: number; heightShare: number; thickM: number; turnDeg: [number, number, number] } = { kind: 'hurricane', place: 'miami-fl', over: ANCHOR_POINTS_DEG['miami-fl']!, midOverLandM: 0.16, widthShare: 1.5, heightShare: 0.65, thickM: 0.1, turnDeg: [-90, 0, 0] };
