// Named settings of the stage's built bodies (src/world/stage/; the lead's grant of Dec 6, 2026, 3:08 PM MT). Every body
// here is dressed by the glass's own dress (src/world/glass/dress.ts), by import. Starting numbers, read by eye on the
// approved pictures; each says on which.

/**
 * THE ROD, the Storm page's glass measuring rod (kit/spec/MOTION.md 8.3 and 12.8; approved 13 Storm). Its width and
 * height are the staged box's (src/scenes/storm/). Read on Desktop 13 at full size: a clear round rod about 27 px wide
 * with a flat top whose edge is rounded, and at each mark a thin collar standing a little out of it.
 */
export const ROD = {
  /** Faces round the rod. */
  sides: 40,
  /** The rounding of the top's edge and of the foot's, as shares of the rod's radius. */
  topRoundShare: 0.35,
  footRoundShare: 0.12,
  /** Points along a rounding and along a collar's bulge. */
  roundSteps: 5,
  collarSteps: 6,
  /**
   * Fewer faces and points where the rod stands narrow (fault 144; ./index.ts, `rodShape`). The three numbers above are
   * the whole rod: every capture, and Desktop's `high` and `medium`. Read on the tree's stills, the rod is 28 CSS px
   * wide on Desktop, 24 on iPad and 17 on iPhone; a level caps the pixels to a CSS px (config `tiers.budgets`), so it
   * stands 56 and 42 px wide on Desktop's `high` and `medium` and 28 at its `low`, 36, 30 and 24 on iPad, 33, 25 and 17
   * on iPhone. `fewer` is the rod from about 24 to 36 px wide, `fewest` the rod under that.
   */
  less: {
    fewer: { sides: 24, roundSteps: 3, collarSteps: 4 },
    fewest: { sides: 16, roundSteps: 2, collarSteps: 3 },
  },
  /** A mark's collar: how far it stands out of the rod and how tall it is, as shares of the rod's radius. */
  collarOutShare: 0.2,
  collarTallShare: 0.32,
  /** The values the stage hands on the object: the marks' heights as shares of the rod's height, from its foot. */
  marksValue: 'marks',
  /**
   * The value by which the stage asks for a rod that narrows: its top's radius as a share of its foot's (0: a point).
   * Pressure's needle hands it (approved 06: a slender needle narrowing from its hub to its end), and Wind's arrow's head
   * hands 0 (approved 04: a pointed head).
   */
  tipValue: 'tip',
  /**
   * The value by which the stage asks for a rounder top: the rounding as a share of the rod's radius, in place of
   * `topRoundShare` (1: a whole dome). This Week's pillars hand 1 (approved 03: each pillar ends in a round dome).
   */
  roundValue: 'round',
  /**
   * The parts beside the Storm page's rod that are drawn as rods of their staged boxes (the lead's ruling of Dec 7, 2026,
   * 10:36 AM MT): This Week's pillars (approved 03: seven clear round pillars standing in the sea), Pressure's needle
   * (approved 06), Wind's arrow, its shaft and its head (approved 04), and the instrument ring's marks on Wind and on Pressure
   * (approved 04 and 06; the part keeps the name `pressure-ticks`): all the marks ONE mesh and one draw a pass (./index.ts,
   * `createMarksDrawer`; the lead's ruling of Dec 7, 2026, 3:34 PM MT, way B. As a rod each they were 138 calls a frame).
   */
  parts: ['pillars', 'pressure-needle', 'wind-arrow', 'pressure-ticks'],
  /** The Storm page's own rod, the part this drawer is registered under with no part named: its door makes the config's rod, and the rods of that name the frame it is handed holds (their marks come with a value). */
  own: 'rod',
  /** Faces round a mark of the ring (./geometry.ts, `marksMesh`): the least that reads round; a mark is a hair about 2 CSS px wide. */
  markSides: 6,
  /**
   * The dress of a rod with a domed top, This Week's pillars, over the rod's own (./index.ts; the lead's rulings of Dec 7,
   * 2026, 5:49 and 6:08 PM MT, beside approved 03 at 1:1 and on the whole frame at a third: the crown clear, not black; a
   * bright warm line down both sides that still reads at a third, where a line at a power of 6 was a hair round nothing).
   * Words of the glass's own dress (src/world/glass/dress.ts), no shader text of the stage's. `reachM`: the leaving ray is
   * landed this far behind the pillar, metres, on the sea and the sky that stand behind it (at the glass's own 2.5 m the
   * crown read the dark high sky and iPhone's shaft held a straight-sided block). `rim` and `rimThin`: the lit rim's amount
   * and its power, a narrow bright line where the glass's own is a wide pale band. `rimTint` and `rimFar`: the line's colour
   * on the side toward the sun and on the side turned from it, ONE warm white read by eye on approved 03's rims, over one
   * so the line stays bright; written twice (the lead's ruling of 6:29 PM MT) and held equal by tests/stage-pillars.test.ts.
   */
  domed: { reachM: 0.3, rim: 3, rimThin: 3, rimTint: [1.6, 1.15, 0.8], rimFar: { rgb: [1.6, 1.15, 0.8], share: 1 } },
  /**
   * A pillar stands IN the sea and rises out of it in the move from Now (kit/spec/MOTION.md 9.4: "their pillars rise out
   * of the sea beneath them as rigid wholes"; the mover poses it under the water and lifts it, src/motion/stageMove.ts).
   * The sea is a picture and hides nothing, so the glass cuts the pillar at the resting water (the glass's own
   * `waterCut`, the arch's word, `ARCH.waterCut`), in the eye's view and in the sea's image. `levelM`: the water's
   * level, metres; `softPx`: how soft the waterline is, pixels. Without it the whole pillar stood drawn under the sea,
   * and its image over it, from the first frame of its rise (kit/FAULTS.md row 374; MEASURED on main e078f60d, iPad,
   * Now to This Week under rain: no pillar at frame 60 of 240, seven whole at 61 with their tops 7 to 20 mm under).
   */
  inSea: { waterCut: { levelM: 0, softPx: 1 } },
  /**
   * THE CROWN'S LIT RIM AS IT COMES OUT OF THE SEA (kit/FAULTS.md row 565; MEASURED by a knock-out, Dec 13, 2026: with the
   * rim at 0 the low cap of frames 90 to 105 of Now to This Week is clear glass, with it the cap is white from edge to
   * edge on iPhone, since a cap seen nearly level is all outline). The pillar is dressed with `low` of its rim and the
   * glass's own `rimTimes` gives the rest back by how far the crown's top stands over the water: whole at `fullM`,
   * metres, and above. At rest every pillar stands higher, so the rest frame is as it was. `low` is a power of two so
   * that the whole is the rim's own number to the bit.
   * LAB CELL B (the lead's D1479 item 5, Dec 13, 2026; lands nowhere): the rim stays at `low` until the crown's top stands
   * `fromM` over the water and is whole at `fullM`. Cell E had no `fromM` and `fullM` 0.06: the rim was 0.35 of its whole at
   * frame 91 of Now to This Week (the top 20 mm up) and 0.78 at frame 100 (40 mm up), and the mound under the icon still
   * wore a white rim. The first cell (`fullM` 0.13, no `fromM`) read 0.18 and 0.33 there: thinner, white again at the flanks
   * by frame 97. With `fromM` 0.04 the rim is `low` to frame 99 and whole from frame 131. The least pillar a week can stand
   * is 0.139 m at rest (0.34 of the tallest, src/data/weekHeights.ts), so every rest frame still has the whole rim.
   * CELL C: `power`, the ramp's shape between `fromM` and `fullM` (the share of the way to the power). MEASURED on cell B
   * (a smooth step, iPad, white pixels under the lone sun): the rim reads as white as main's from about 0.35 of its whole, so
   * B's rim came on over frames 100 to 112 (124 white px, then 324, 457, 584 at frames 104, 108, 112; main about 590). With
   * the power 3 the rim reaches 0.35 of its whole at about two thirds of the rise, so the white comes on over about twice the frames.
   * CELL D (the lead's word of 9:10 PM MT, Dec 13, 2026): the rim keyed to the lift's own share, ONE number for all seven at a
   * frame, in place of each crown's height in metres: SEEN on cell C (Desktop frame 124, iPhone back frames 116 and 124) the
   * low pillar was still a rimless grey dome while its six neighbours wore white rims. `fromShare` and `fullShare`: the share
   * of a pillar's own height that stands over the water (the top of its box over the sea over its box's height; the same for
   * every pillar at a frame, src/motion/settings.ts UNDER_SEA_SHARE). 0.13 and 0.43 are cell C's 0.04 m and 0.13 m on a pillar
   * 0.73 of the tallest (0.299 m); on the lowest a week can stand (0.139 m) they are 18 mm and 60 mm. At rest the share is 1.
   * LAB CELL (the lead's D1546, Dec 13, 2026; lands nowhere): `fullShare` 0.995 for 0.43. The row stands nearer the camera in
   * the rise than at rest, so a whole rim was wider on the screen there than at rest (MEASURED on rows through the pillars'
   * upright sides, css px at 230 and over: iPad 1.37 at frame 140 against 0.93 at rest, Desktop 1.37 at frame 148 against 0.81),
   * and on iPhone the two whole rims either side of a 2 to 4 px slot read as a double white line at frames 124 to 140. With
   * 0.995 the rim is whole from frame 204, where the row is within 10 mm of its rest place; at frames 124 to 140 it is 0.14 to
   * 0.21 of its whole. First try 0.94 (whole from frame 188): Desktop read 0.84 to 0.86 at frames 172 to 188 against 0.81.
   */
  // LAB CELL, the lead's D1818 (Dec 14, 2026, 11:44 AM MT, row 594), rung B2: the rim at 0.25 of its whole from the first frame a crown
  // is seen (rung B's start, the lead's pick D1812, for first crowns less thin and dim than rung A's 0.125 from 0.13 of the height),
  // and held low until the row opens: whole at 0.995 of the height with the power 4 (0.36 of its whole at 0.62 of the height, about
  // frame 150 of Now to This Week). Rung B (whole at 0.6, power 1.5) is set down: MEASURED on iPhone, px over luma 235 in one crop,
  // rung A then B: 866 and 3,950 at frame 140, 926 and 4,841 at frame 150; whole white rims on neighbours a slot apart, D1546's
  // doubled line. Rung B2 there: 896 and 1,017. Not passed by eye.
  seaRim: { low: 0.25, fromShare: 0.02, fullShare: 0.995, power: 4 },
  /**
   * LAB (row 594, the crown's body; the lead's D1821: the first day's pillar reads as a dark dome about frames 110 to 140 of
   * Now to This Week; lands nowhere). MEASURED on iPad, Dec 14, 2026 (mean luma of a fixed box, the first day's dome against
   * the sea behind it): 35 against 68 at frame 110 and 72 against 103 at frame 130 as dressed; with the glass's `sheen` at 6
   * (the sky's mirror on the face) 65 against 68 and 94 against 103, with no new white line. A fixed sheen changes the rest
   * frame, so the pillar is dressed with the glass's own plain `sheen` (GLASS.sheen) and the glass's `sheenTimes`
   * gives `low` times it while the crown is low, eased back to 1 by the same share the rim comes by (`seaRim`): `low` up to
   * `fromShare` of the pillar's own height over the water, 1 from `fullShare` up, the share of the way to `power` between.
   */
  seaSheen: { low: 6, fromShare: 0.02, fullShare: 0.995, power: 3 },
  /**
   * LAB CELL (the lead's D1517 (a), Dec 13, 2026, row 629; lands nowhere): A PILLAR AMONG ITS NEIGHBOURS. The crowns rise
   * while the row is still as close as Now's plates stand, closer than a pillar is wide (MEASURED on the lab base: iPhone's
   * least pitch 62 mm at frame 80 and 81 mm at frame 119 under a 100 mm pillar; iPad's 94 mm at frame 96), so they stood rim in
   * rim. `part`: the part whose pillars it holds. `ofPitch`: the widths of two neighbours' crowns WHERE THE SEA CUTS THEM
   * take no more than this share of the way between the two, so the rest of it is water between their rims.
   * FIRST FORM (lab a4729aecd, 0.85 of the way against the pillar's whole width): no touching on three sizes, but the lead's
   * word of 10:48 PM MT (D1524): on iPhone at frames 100 to 140 the pillars read as tall thin arches (thimbles). A low crown
   * was narrowed although the sea cut it small (54 mm of 100 at frame 84).
   * THIS FORM (D1524 item 2): nothing is narrowed until two crowns would in fact meet at the water line, so the dome keeps
   * its round form while it is low. 0.92 COMPUTED from the staged frames of the lab base before the build: narrowest 0.644 of
   * the rest width (iPhone frame 97; the lead's floor is about 0.6), 0.696 while a dome is under half its height (the
   * lead's about 0.7), least gap 5.1 mm (the term is 2 mm), iPhone narrowed frames 85 to 163 in place of 84 to 183; iPad
   * narrowest 0.888, Desktop never. At rest whole on the three sizes (iPhone's 100 mm of 123 mm is 0.813).
   * A starting number, ruled by nobody.
   */
  apart: { part: 'pillars', ofPitch: 0.92 },
} as const;

/**
 * A BODY THAT RIDES THE SEA BY ITS ARRIVAL (./ride.ts): the Map's slab (`slabPart`), never in a frame that holds the
 * Storm's slab (`notWithPart`). `underM`: how far under the sea its highest ground stands at the far end of its way,
 * metres: 2 mm, so the last peak is under in the last frame of the leaving and stands out in the frames before it.
 * `ease`: the power the share out of the sea goes by (0.5: half the way out in the first quarter of an arriving; a
 * leaving slab keeps its top over the water for five sixths of its time and its peaks to the end). Read by eye on the frames.
 */
export const SEA_RIDE = { slabPart: 'map-slab', notWithPart: 'storm-slab', underM: 0.002, ease: 0.5 };

/**
 * THE CARRY'S DOOR (./ride.ts; kit/spec/MOTION.md 9.4, Map to Storm): the five numbers the land's drawers lay a carried slab
 * by, as the land's builder named them (src/world/land/cross.ts, `carriedBy`), and the part whose rest is the far end of the
 * way (`stormPart`). The mover's own words on the slab are `GROUND_CARRIED` of src/motion/travellers.ts.
 */
export const GROUND_CARRY = { stormPart: 'storm-slab', growKey: 'carryGrow', xKey: 'carryX', zKey: 'carryZ', fromXKey: 'carryFromX', fromZKey: 'carryFromZ' } as const;
/**
 * THE STORM'S BODY ON THE CARRIED GROUND (./ride.ts; MOTION 9.4: "the cell grows in the frame; on beat 3 its glass clears
 * into the Storm sculpture's detail"). The Map's cell and the Storm's sculpture are one storm in two makes of nearly one
 * size on the stage (0.666 m and 0.600 m wide on Desktop), while the ground under them is one ground at two sizes many
 * times apart. A body that grew with its slab was therefore a veil over the whole country as a cell and a dot as a tower
 * (READ on main 23dad846, Desktop, frames 72 to 152 of 240). So the storm's own bodies keep to the storm's point and do
 * not take their slab's growth: every body of the Storm's unit stands at `grow` times its rest size all the way, and the
 * Map's cell of that storm (part `cellPart`, its place the slab's carried place) goes from its own width toward the width
 * it says under `wideKey` (the sculpture's, written by the Map's staging) by the way. Working numbers of a first form.
 */
export const STORM_BODY = { cellPart: 'storm-cells', wideKey: 'handedWideM', grow: 1 } as const;
/**
 * THE TOWER, the Storm page's sculpture (kit/spec/MOTION.md 8.3 and 12.8; approved 13 Storm; the lead's rulings of Dec 6,
 * 2026, 3:29 and 3:46 PM MT: "its own lobes in `src/world/stage/`, shaped by the world's `fitLobes` and
 * `buildCloudGeometry` and dressed by `dressGlass`, all by import"; "the anvil as about ten round balls with deep necks
 * and a full ball at each end; the flare under it; the column to the picture's width"). Three pieces of bubbles, each
 * fitted to the staged box of its name (the stage's `storm.sculpture.top`, `.tower`, `.base`; iPhone's make under
 * `storm.sculpture.iphone`, src/scenes/storm/settings.ts `SCULPTURE_ID`): an anvil across the top,
 * a narrow column, a base disc. Each piece is one closed body, whole about its own middle as the world's mesh builder
 * asks. NOT REGISTERED: a look only until its light stands. Starting numbers, read by eye on Desktop 13 and iPhone 13.
 */
export const TOWER = {
  /** The lightning inside: how far up the anvil's height the channel begins and how far up the column's its foot stands (the picture's ends inside the column, over the dish); `lineShare`: the drawn channel's share of the stroke's own (the picture's forks go soft into the cloud; the heart is the light round it); the soft radius of its light in the cloud, a share of the anvil's width, and its amount at a full stroke (times the lightning's own colour). */
  bolt: { topShare: 0.35, footShare: 0.08, lineShare: 0.6, glowWideShare: 0.045, glowAmount: 0.6 },
  /**
   * THE CLOUD INSIDE: the dress's body of vapour by formula. `anvil`, `column`: the masses' count, their soft radius
   * (a share of the anvil's height, of the column's width), how far along the anvil's half length the row reaches, and how far
   * from the column's two ends its first and last stand, in radii. The rest are the dress's `milk` numbers.
   */
  inside: {
    anvil: { count: 5, radiusTallShare: 0.36, reachShare: 0.6 },
    column: { count: 4, radiusWideShare: 0.4, endShare: 0.75 },
    depthAcross: 2.5, tileShare: 0.4, noise: 1, bright: 22, cover: 0.8, sun: 0.35, fill: [0.6, 2.2, 0.3], rimSoft: 0.3, facet: 0.6, billow: 1.0, shade: 0.8,
    // The cloud moves (MOTION 8.3; the world's builder's line): tiles of its noise a loop, a whole count so it closes; half under reduced motion.
    // `wisp` (the world's builder's line, a first form): the cloud stands in wisps so its climb reads; the share of its cover cut between them, the noise's two ends of the cut, and the noise's scale along its way (drawn out).
    flow: { perLoop: 2, stillPerLoop: 1, wisp: [0.6, 0.45, 0.8, 0.4] as readonly [number, number, number, number] },
  },
  /**
   * THE LIT CORE (the lead's eye of Dec 11, 2026, 4:17 PM MT: clear glass round a lit core with a bolt, where frosted grey
   * balls stood; kit/spec/MOTION.md 8.3: lit from inside). `restAmount`: the band of the lightning's own colour that stands
   * up the tower's axis in every frame, between strikes too, as wide as the strike's (`bolt.glowWideShare`). `crawl`: the
   * page's `lightning.glow`, a violet light climbing the tower with no stroke: a short band `longShare` of the channel's
   * length, `amount` at the middle of its climb, none at its two ends. With it the cloud inside stands thinner and dimmer
   * (`inside.cover` 0.35 for 0.94, `inside.bright` 8 for 27; read on four trial sets of stills, Desktop, 5:05 PM MT).
   */
  /*
   * `slow`: reduced motion's glow (8.3, Reduced motion: "`lightning.glow` rises and falls over 2 bars and changes no part of
   * the frame by more than 10% of full brightness"): the whole core swells by `amount` over the rest's and eases back, once
   * every `bars`; no band climbs and nothing strikes.
   */
  /*
   * THE TOWER'S FAULTS, a first mend (Dec 11, 2026, 7:50 PM MT; the lead's wrong-first list of 5:35 to 6:10 PM MT: dark balls
   * with pale rims, a pink bar for a violet bolt, the bolt as dark flecks on iPhone, the slow glow faint). Read on three
   * rounds of stills beside approved 13 (Desktop frames 96 and 128, iPhone and iPad 128), thirteen trial sets:
   * - `rgb`: the core's own colour, linear before exposure, where the world's lightning colour stood (0.116, 0.084, 0.145:
   *   red over blue 0.8, a pink bar on the dusk frame). Bluer, so the band reads violet blue as the picture's bolt does.
   * - `inside.cover` 0.35 to 0.8, `inside.bright` 8 to 22, `inside.fill` 0.3, 1.6, 0.1 to 0.6, 2.2, 0.3: the cloud in the
   *   balls stands paler, so a ball is no dark marble. MEASURED, Desktop, the anvil's mean of 255: approved 46, 63, 87;
   *   before 28, 41, 66; now 44, 57, 84. The column's at rest: approved 78, 83, 98; before 62, 65, 91; now 82, 95, 127.
   *   NOT YET: clear glass with glints; the balls read as frosted, and bluer than the picture's.
   * - `linesLevel` 1.5 to 2.2: the lit lines brighter (the picture's highlights are near white).
   * - `slow.amount` 0.12 to 0.2: MEASURED on Desktop under reduced motion, the most any pixel changes between the rest and
   *   the swell's top: 5.9% of full brightness at 0.12, 10.6% at 0.25; 0.2 stands under the kit's 10%.
   */
  core: { rgb: [0.1, 0.085, 0.19], restAmount: 0.25, crawl: { amount: 1.2, longShare: 0.3 }, slow: { bars: 2, amount: 0.2 } },
  /**
   * THE WHOLE TOWER'S CLOUD for the vapour's ONE body (./tower.ts, `towerBody`; the vapour's ask and the lead's word of Dec 6,
   * 2026, 7:08 PM MT: one list of at most 8 soft masses): the anvil's row as `inside.anvil` writes it and `columnCount`
   * masses up the column, as `inside.column` writes them but one fewer, so the list is eight.
   * `hung`: true and the vapour's drawer draws it (`createVapourBody`, its row `row` of VAPOUR.bodies), in `behind` and in the
   * sea's image, and the balls are then shells of clear glass with no cloud and no light of their own (the lead's word of
   * the same hour: balls as shells with no `milk`, no `inner`). false: the cloud is the dress's own `milk`, piece by piece
   * (`inside`), as it was. IT STANDS AT false: hung, the vapour's body at its starting numbers DARKENS the tower on the
   * fixed still (MEASURED Dec 6, 2026, 10:33 PM MT, Desktop: the pixels it touches go from 21, 34, 60 to 15, 23, 44 of
   * 255), so the tower reads as dark empty balls; the row's light is the vapour's to raise, then this word is turned.
   */
  body: { columnCount: 3, hung: false as boolean, row: 'storm-tower' },
  /**
   * The bubbles' glass (the lead's word of Dec 6, 2026, 5:35 PM MT: clear balls, bright rims, the vapour seen through them):
   * what a metre of it takes of red, green and blue (thinner than the glass's own, so a ball the cloud does not reach is
   * clear, not a dark marble), and the sky's line on the side turned from the sun, by `share` this colour at the line's
   * own brightness (a white line where the dusk sky's is blue).
   */
  glass: { absorbPerM: [0.2, 0.12, 0.08], rimFar: { rgb: [1, 1, 1], share: 0.8 } },
  /**
   * Fewer divisions a ball at a size's lower levels (fault 144; ./tower.ts, `towerLess`): the anvil's, the column's;
   * none in capture or at `high`. The tower is drawn in the glass's three passes, so a frame holds three times its
   * mesh. Read on the stills, a ball of the column stands about 39 CSS px wide on iPad and 19 on iPhone, a ball of the
   * anvil about 32 on iPhone; a level caps the pixels to a CSS px (config `tiers.budgets`: 1.5 at iPhone's `medium`,
   * 1 at every `low`). The column's balls are never divided less than once (`tower` 1): as plain icosahedra they
   * stand apart as hexagons with gaps between (looked at on iPhone, Dec 6, 2026).
   * `mirror`: whether the sculpture and the rod are drawn in the sea's image at that level (fault 144, item 1; the
   * lead's ruling of Dec 6, 2026, 10:23 PM MT: OUT where the table binds, at `low` on every layout and at `medium` on
   * iPhone; IN at `high` and in capture). MEASURED on the capture frames with and without it: iPhone 155 pixels of
   * 334,836 differ, each by 1 of 255; iPad and Desktop equal by bytes: the slab under the dish does not show the
   * mirror today (fault 159), so the draw bought nothing there and cost about 35,000 triangles and 4 calls a frame.
   */
  less: {
    none: { top: 0, tower: 0, mirror: true },
    desktop: { medium: { top: 0, tower: 0, mirror: true }, low: { top: 1, tower: 1, mirror: false } },
    ipad: { medium: { top: 0, tower: 1, mirror: true }, low: { top: 1, tower: 1, mirror: false } },
    iphone: { medium: { top: 1, tower: 1, mirror: false }, low: { top: 2, tower: 1, mirror: false } },
  },
  /**
   * THE DOOR'S SLICE (kit/03-METHOD.md part 16, line 303: "in slices of at most 50 ms of work"; ./tower.ts, `warmBuffers`):
   * how many balls of a piece one call of the door makes. MEASURED in node, Dec 6, 2026: a ball of the anvil (320 triangles
   * at its whole detail) is made in 1.1 to 2.1 ms, a ball of the column (180 triangles) in about 0.5 ms; these counts hold a
   * call near 15 to 25 ms on that machine, under half the slice.
   */
  door: { balls: { top: 12, tower: 40 } },

  pieceValue: 'piece',
  /** How round a join between two lobes of one piece is, as a share of the piece's width (the world's smooth union): small, so a neck stays a neck. */
  smoothShare: { top: 0.004, tower: 0.004 },
  /** The mesh's fineness for each piece (the world's builder: an icosahedron this many times divided; 20 x (n + 1) squared triangles). */
  detail: { top: 3, tower: 2 },
  /**
   * The bright lines' own level on this body (the lead's ruling of 4:09 PM MT, Dec 6, 2026: one trial): the glass's
   * own `rimTint`, by which a dress multiplies its lit rim's light, here one number for the three colours, so the lines
   * keep the scene's own colour and only stand brighter. No light is added. The picture's column sides are white where
   * the lines at level 1 are the dusk sky's blue at a low level.
   */
  linesLevel: 2.2,
  /** The height the pieces' lobes are written at before the world's fit, metres: the fit probes a width between 0.2 and 0.6 m up. */
  writtenMidM: 0.4,
  /**
   * The anvil: balls standing round a level oval, evenly along its line, one whole ball at each end of the long axis.
   * `ballTallShare`: a ball's radius as a share of the piece's height. `spacingOverBall`: the distance from ball to ball
   * over that radius (it gives the count: about ten are seen along the front on Desktop; the larger, the deeper the
   * necks). `endShare`: an end ball's radius as a share of the largest (the picture's end balls are the smallest).
   * `swell`: the balls' sizes in turn from an end (uneven, as bubbles are; the far row the same as the near, so no
   * scallop of one crosses the other's). `rise`: how far each stands over the middle height, as shares of a ball's
   * radius, in turn the same way (the picture's top is uneven). `deepShare`: the oval's depth as a share of the staged box's. The spine: balls
   * along the long axis inside the oval, `spineReach` of the half width, each `spineShare` of a ball, the middle one
   * lifted `spineLift` of a ball's radius (the low dome over the column); none hangs under the rim's balls.
   */
  anvil: { ballTallShare: 0.36, spacingOverBall: 1.0, endShare: 0.9, deepShare: 0.6, swell: [1, 0.84, 1.1, 0.8, 1.06, 0.9, 1.14, 0.86], rise: [0, 0.16, -0.1, 0.22, -0.04, 0.12, -0.14], spineReach: 0.8, spineShare: 1, spineLift: 0.32 },
  /**
   * The column: `levels` rings of `around` small balls. `wideShare`: the width of its widest ring over its staged box's (the
   * box was read at the column's necks, 180 px on Desktop; the picture's column is about 200 px wide, its foot wider). A ball's radius is
   * `ballWideShare` of the width; each level is turned `turnDeg` on from the one under it. `foot` and `head`: the sizes
   * of the rings from the foot up and from the anvil down (the flare at the very foot and under the anvil); every other
   * ring is 1, so the column is straight. `swell` and `lift`: each ball's own size and how far it stands over its ring, as
   * a share of the distance between rings, in turn round a ring, each ring begun `swellStride` further on in the tables
   * (uneven, as bubbles are; a fixed table, no chance in it). It stands on the dish's floor and runs `intoTop` of the anvil's height into
   * the anvil, so the three read as one body. `sideStraight`: the share by which a smaller ball stands further out to keep the
   * column's side straight (1: a straight side; 0: the side as uneven as the balls).
   */
  column: { levels: 10, around: 13, wideShare: 1.38, ballWideShare: 0.112, turnDeg: 13.85, swell: [1, 0.88, 1.1, 0.92, 1.06, 0.86, 1.08], swellStride: 3, lift: [0, 0.16, -0.12, 0.08, -0.18, 0.12, -0.06], foot: [1.25, 1.14, 1.05], head: [1.12, 1.05], sideStraight: 0.4, intoTop: 0.1 },
  /**
   * The base: the picture's is a smooth dark dish with a bright lip, not bubbles, so it is turned about the axis
   * (./geometry.ts, `turned`) as the rod is. `sides` faces round it; `steps` points from its under pole to its lip,
   * where it is widest, so its wall looks down; `square`: how square the wall is (1 a round bowl, towards 0 a flat plate). Inside the lip (`lipShare`
   * of the half width) the floor is sunk `sunkShare` of the height and is `floorShare` of the half width across: the
   * column stands on it, so the dish's upper face is not seen as a strip before the column's foot. `tallShare`: the dish's
   * height over its staged box's, grown upward from the box's under side (the picture's is 50 px tall on Desktop where the box
   * is 43). `absorbPerM`: its glass's own colour, what a metre of it takes (the picture's dish is DARK GLASS with a bright lip:
   * dark at its middle, clearer toward its rim). FIRST MEND, Dec 11, 2026 (the land's note of 2:53 PM MT: a black base disc under
   * the sculpture): 60, 56, 48 a metre drew a flat black disc on Desktop; of two trials read beside approved 13, 12 a metre
   * (dark middle, a lighter rim) stands nearer than 3. Not yet: the lip's bright highlights and the drips under it.
   */
  base: { sides: 48, steps: 10, square: 0.6, lipShare: 0.93, floorShare: 0.86, sunkShare: 0.3, tallShare: 1.25, absorbPerM: [12, 11, 9.6] },
} as const;

/**
 * The instrument ring of Wind and Pressure as glass (approved 04 and 06: a clear hoop turned a little about its upright, a
 * pointed mark out of it and one into it at each quarter; the lead's ruling of Dec 7, 2026, about 9:54 PM MT, row 1). The hoop
 * is a circle as tall as the staged box, turned about its upright until it is as wide as the box. `tubeShare`: the tube's
 * width across, a share of the box's height; `sides`, `tubeSides`: the faces round the hoop and round its tube. `point`: a
 * pointed mark's length and its foot's radius (the outer mark's, the inner's), shares of the box's height, its faces, and how
 * far its foot stands inside the tube, a share of the tube's radius. Its dress is the pillars' (`ROD.domed`), as it stands.
 */
export const RING = {
  tubeShare: 0.055, sides: 96, tubeSides: 16,
  point: { lengthShare: 0.065, radiusShare: [0.025, 0.013], sides: 12, seatShare: 0.5 },
} as const;

/**
 * THE MOON'S GLASS STARS (kit/spec/MOTION.md 6.5; approved Desktop 8, iPad 8, iPhone 8; made Dec 8, 2026, in place of three
 * stand-in boxes): the part `part`, each staged box ONE body as wide as the box, drawn by the rods' drawer after the family's
 * clear ball, in the glass's own passes (./index.ts). The body is a CUT star of `points` points (./geometry.ts, `starBody`), every
 * second one long: its outline in one plane, its heart lifted before and behind, each point's middle line a ridge. In shares of HALF the star's width, MEASURED on approved Desktop 08 at twice its
 * size (the top star and the left one, about 4 px either way): the point `up` and the point `down`, a point on a `diagonal`
 * (the two to the sides are 1); `wide`, `wideDiagonal`: a long and a short point's radius at its root (by eye on the same
 * crop). `deep`: the heart's depth over a long point's root (by eye: flatter than wide); the same body at every level (a star is
 * 112 triangles).
 * `up` and `down` RAISED (the lead's ruling of Dec 9, 2026, 1:52 AM MT) from the first read (1.18 and 1.08) by 1.11, both alike: a
 * ruler on Desktop 08 (the largest joined body over its ground's median + 30, good to about 10 px) read the picture's three stars
 * 217, 209 and 187 px tall at widths of 178, 179 and 143, where ours stood 189, 190 and 158 at 176, 170 and 139; tall over wide
 * is 1.135, 1.045 and 1.15 times ours, 1.11 in the mean.
 * `dress`: the pillars' dress (`ROD.domed`) is taken first; these words stand over it: the lit line white on both sides,
 * where the pillars' is warm (the picture's stars are outlined white). KEPT FROM THE LAB GRAB of Dec 8, 2026, 7:05 PM MT (four
 * draws beside approved Desktop 08 at 1 to 1, the lead's order of 6:36 PM MT): the white line, and the roots 1.3 times the
 * first read (0.17 and 0.11). Not kept: the rim's power at 1.5 (pale soft bands, a dark ridge: paper, not glass) and a heart
 * of radius 0.06 at 14 times (a blur as wide as a point's root, where the picture's bead is a sharp dot).
 * THE CUT (the lead's rulings of Dec 9, 2026, 3:31 and 3:59 AM MT: the body closes at the lab's draw Y3, no more numbers; all by
 * eye beside approved Desktop 08 at 1 to 1): `line`: the two thin lit lines of a facet, `edge` the outline's wedge and `ridge` the
 * ridge's, shares of the facet's width at the valley and at the heart; `graze`: how far the ridge's wedge's normal stands out of the
 * star's plane; `light`: the side of a point whose ridge is lit (across, up); `turn`: how far the outline's wedge's normal stands
 * out of the plane at its inner line and at the outline. `face`: how far a face's normal stands out of the plane [at the ridge's
 * line, at the outline's line], on the ridge's `lit` side and on its `shade` side, so the rim's light lies on it as a veil that
 * turns. `heart`: a small face at the heart with the facet's own plane, `share` of the way to the valley and to the tip, lifted
 * `lift` of the star's depth. In `dress` with the cut: `edgeCoverPx` (the outline covered a pixel wide), `reachM` and `absorbPerM`
 * (a thin clear body: what stands behind is landed close and takes no colour), `rimThin` (the rim's light kept to a thin line),
 * and the lit line cooler (`rimTint`) so the sun's cream reads silver. In `core` with the cut: a sharper, brighter bead (radius
 * halved, 30 times).
 * `core`: the light at the star's heart (MOTION 6.5: "their cores take turns to brighten", 15 percent, each once a loop,
 * evenly spaced; under reduced motion the cores are kept): the glass's own light within, `rgb` linear before exposure,
 * `radius` its soft radius as a share of the star's width, `amount` how many times `rgb` at the middle, `swell` the share it
 * brightens by at its turn, `sharp` how short the turn is (the power of the loop's cosine).
 * THE HEART AT HALF ITS RADIUS AGAIN (the lead's ruling of Dec 12, 2026, 5:28 PM MT on the lab's sheets: "0 is not the answer; the
 * heart's size is the fault, not its amount"): 0.015 to 0.0075, the amount kept at 30. MEASURED on Desktop at 2x, the px a heart
 * changes: 163, 136 and 89 (15, 14 and 10 wide, the hottest 237, 238, 240) at 0.015; 41, 35 and 20 (7, 7 and 5 wide) at 0.0075,
 * where approved Desktop 08 shows no bead at the stars' middles.
 */
export const STAR = {
  part: 'moon-stars', points: 8, up: 1.31, down: 1.2, diagonal: 0.75, wide: 0.22, wideDiagonal: 0.143, deep: 0.7,
  dress: { edgeCoverPx: 1, reachM: 0.02, absorbPerM: [0, 0, 0], rimThin: 6, rimTint: [1.05, 1.2, 1.5], rimFar: { rgb: [1.3, 1.3, 1.35], share: 1 } },
  core: { rgb: [0.3, 0.32, 0.36], radius: 0.0075, amount: 30, swell: 0.15, sharp: 8 },
  line: { edge: 0.2, ridge: 0.16, graze: 0.08, light: [-0.6, 0.8], turn: [0.3, 0] },
  face: { lit: [0.37, 0.45], shade: [0.45, 0.41] },
  heart: { share: 0.16, lift: 0.03 },
} as const;

/**
 * TONIGHT'S RIBBON (LAB, cell ribbon; the lead's order of Dec 10, 2026, 3:54 PM MT; kit/spec/MOTION.md 7.3 and line 1417):
 * one round tube of clear glass through the stage's pieces, ONE mesh. `part` its part; `sides` the points round its section;
 * `steps` how many rings stand between two pieces' joints, on a smooth line through the joints, so the tube has no corner.
 * `round`: the tube's section, 1 a true round (the small icons' `taperTube` takes how far it is pressed flat).
 * Its dress is the rod's, as it stands. Starting numbers.
 */
export const RIBBON = {
  part: 'ribbon', sides: 24, steps: 4, round: 1,
  /**
   * THE GOLD AT THE SUNRISE END (kit/spec/MOTION.md 7.3: "Gold begins where sunrise (5:32 AM) falls on the line"; "The gold glow at
   * the sunrise end rises and falls by 5%, once per loop"), a first form (the lead's order of Dec 11, 2026, 1:13 PM MT). It is light
   * inside the tube's own glass, by the dress's own lights (src/world/glass/dress.ts, `inner`): no body, no draw and no shader text
   * of its own. `part`: the stage's object that says where the sunrise falls (src/scenes/tonight/index.ts, `tonight.sunrise`).
   * `bands`: the lights, end to end from there to the tube's east end (the dress takes 8 at most; one is the bead's, below). `radius`: a light's soft radius
   * in times of the tube's. `amount`: the last band's; the first is `least` of it and the ones between rise evenly, so the gold
   * grows toward the morning. `swell`: the rise and fall, once a loop. `rgb`: its own colour (it glows: kit/03-METHOD.md line 73).
   * Starting numbers, read by eye on approved Desktop 02.
   */
  glow: { part: 'sunrise-glow', bands: 7, radius: 0.9, amount: 0.9, least: 0.15, swell: 0.05, rgb: [1, 0.5, 0.12] },
  /**
   * THE TRAVELLING BEAD (kit/spec/MOTION.md 7.3, Leading: "A soft bead of light travels inside the tube from the left end to the right
   * end, the way the night runs, once per loop. Each hour sculpture catches a `glint` as the bead passes under it"; Tests: "The bead
   * passes sculpture number i of n at loop position i ÷ n within one frame"; Reduced motion: "The bead becomes a glow resting at the
   * hour now, swelling once per loop"). A FIRST FORM, Dec 12, 2026, by the small things' builder in the stage's file (order 278: a
   * part a visitor does not see is made first; the lead on hold, DECIDED BY SMALL; told to the stage's builder at 9:02 AM MT): ONE
   * light more inside the tube's own glass, of the dress's own lights, so the gold's bands are 7 (they were 8: the dress takes 8 at
   * most). `hours`: the part whose objects say where the hours stand (the small icons' hour sculptures, whose glint fires at i ÷ n).
   * `radius`: its soft radius in times of the tube's; `long`: its half-length along the line, in times of the tube's radius;
   * `amount`: its light; `reduced`: the resting glow's least share and its swell. Its colour is the dress's own (`glow.rgb`: one
   * colour a dress), so it is gold, not yet a white light. Starting numbers, read by eye on Desktop 02's page; no approved picture
   * shows the bead apart from the tube's warm lights.
   */
  bead: { hours: 'hour-sculptures', radius: 1.6, long: 0.5, amount: 1.5, reduced: { rest: 0.5, swell: 0.5 } },
} as const;

/**
 * THE SUN'S ARCH (LAB, cell arch; the lead's order of Dec 10, 2026, 3:54 PM MT; kit/spec/MOTION.md 6.4): one round tube through the
 * stage's pieces, ONE mesh, by the ribbon's own body (./geometry.ts, `ribbonBody`; no second tube maker). `part` its part.
 * `waterCut`: it stands IN the sea, so the glass cuts it at the resting water (the glass's own `waterCut`, as the Map's land has it:
 * the sea is a picture and hides nothing); `softPx` the waterline's soft edge, pixels of the frame. Its dress is the rod's, as it
 * stands. `tickValue`: the value an object of the part carries when it is a tick mark and not a piece of the tube (./geometry.ts,
 * `archBody`). TURN 6, the ticks' form (./geometry.ts, `sliversMesh`): `innerValue`: the value a tick carries for its inner end's
 * width, metres. `sliver`: `sides` faces round a tick; `dome`: the joints of its round outer end, each [how far back from the end,
 * how wide], in half widths of the outer end, read on approved Desktop 07 at 6 to 1 (a round end, not a square one). Starting numbers.
 * `body` (the lead's D753 of Dec 12, 2026, a first form): the tube's thickness is the picture's, yet it read as two thin lines, for
 * a clear solid with no body shows the sky unchanged between its edges. `blur`: the share of what is seen through the tube that is
 * the sky's and the sea's soft light and no image (the glass's own `blur`); `rim`: the amount of its bright lines (the glass's own
 * `rim`). It stays clear (D413: never darker than what stands behind it). MEASURED on Desktop at 7:42 PM, the tube's middle at the
 * crown, levels of 255 over the same place with no body (20 to 22): 2 to 3 at blur 0.2, 4 to 6 at 0.35, 3 to 8 at 0.5, where it
 * read as frosted glass; 0.35 is the least of the three that still gives the tube a body at the crown. `rim` stays 1, the glass's
 * own: the lab had 2, and the type judge (Sun page, 7:42 PM, 1:00 PM, 11:00 PM on the three sizes) found two words new under 3 to 1
 * with it, the feet's times, which stand on the tube's image in the water: "8:30 PM" on Desktop at 7:42 PM 3.79 to 1 before, 2.69
 * at 2, 3.14 at 1.5, 3.87 at 1; "5:32 AM" on iPad at 1:00 PM 3.87 before, 2.97 at 2, 3.36 at 1.5, 3.90 at 1. Brighter lines also
 * read as lines, the fault this body mends. Starting numbers.
 * THE MARKS' OWN DRESS (row 490; the lead's D793, D892 and D915 of Dec 12 and 13, 2026, a first form). `marks`: the dress the marks
 * wear in a draw of their own, over the rod's and cut at the water: all soft light and no image (`blur` 1), the bright lines' amount
 * (`rim`) and thickness (`rimThin`), a soft outline (`edgeCoverPx`), no light inside. They are NOT held clear: over the bright sky by
 * the legs approved 07's marks are darker than what stands behind them (MEASURED on Desktop: 36 to 94 levels of 255 under their ground,
 * and 14 to 21 under at the crown). `sliver.leanDeg`: each mark's normals turn about its length by this much where the face looks
 * straight out and by nothing at the outline, so the bright line is broad on one side (the picture's, the right at the crown).
 * `sliver.lieFlat`: a mark that lies has its normals turned toward the eye, by this share of the way times the sine of its turn from
 * upright (0 at the crown, whole on the legs), which thins its outline's bright lines: MEASURED on Desktop at 7:42 PM, the left side's
 * marks' brightest over their ground 126 to 147 at 0 (white bars), 106 to 141 at 0.5, 70 to 105 at 0.65, none found at 0.72 and 0.8
 * (flat grey, no line); the picture's 24 to 43. The crown's rows are the same at all five. Starting numbers.
 */
export const ARCH = { part: 'arch', waterCut: { levelM: 0, softPx: 1 }, tickValue: 'tick', innerValue: 'inner', sliver: { sides: 8, leanDeg: 25, lieFlat: 0.65, dome: [[1, 1], [0.5, 0.8], [0.2, 0.2]] }, body: { blur: 0.35, rim: 1 }, marks: { blur: 1, rim: 7, rimThin: 0.4, edgeCoverPx: 1 } } as const;

/**
 * HUMIDITY'S DROP (LAB, cell humidity; the lead's order of Dec 10, 2026, 3:54 PM MT; kit/spec/MOTION.md 6.2 and line 1420): a glass
 * tear half full of water. TWO bodies that meet at the water's top and do not nest (the glass writes depth: a body inside another
 * is not seen): THE WATER, a solid from the floor to the level with a flat top, with the bead that hangs under it, and THE AIR over
 * it, a shell from the level to the cap with a flat floor. Both are the one outline turned about the upright axis, each in a dress
 * of the glass as it stands (the rod's solid, and a plain shell). `part` its part. `levelValue`: the value the staged object
 * carries, the water's top as a share of the box's height from its lowest point. `outline`: the body's stations, MEASURED on
 * approved Desktop 05 by the outermost strong step of each row of the picture, about 2 px (box rows 164 to 709, 299 px wide; rows 693, 690, 686, 680, 665, 650, then each 25 to 425, 400, 350, 300, 275 to 200, 190, 180, 172, 168, 165): [height as a share of the box's height from its lowest
 * point, half width as a share of the box's width], rising from the floor's pole to the cap's. `steps`: the rings between two
 * stations, on the smooth line through them; `sides`: the points round. `edgeShare`: how far from the level's corner its two
 * rings stand, a share of the box's height (a crisp rim). `beadShare`: the radius of the bead under the body, a share of the
 * box's height; its lowest point is the box's. `marks`: the gauge marks on the wall's left, toward the eye, each a level hair on the
 * body's face (MEASURED on the picture: about 41 from row 590 up to row 285, 7.6 px apart; each begins 19 px inside the outline
 * and runs 17.5 px, a long one 30): `count` of them from `from` up to `to` (shares of the box's height), each `longEach`th long;
 * `inShare`, `shortShare`, `longShare` and the hair's radius `hairShare`, shares of the box's width; `sides` round a hair. The
 * picture's long marks stand unevenly (rows 311, 347, 467, 560); each fifth is long here. Starting numbers.
 * TURN 4 (the lead's ruling of Dec 10, 2026, 5:08 PM MT, D6 and D417: the outline by the picture, its lean too): each station is
 * now [height, half width, CENTRE], the centre a share of the box's width from the box's middle, toward the left when under 0
 * (./geometry.ts, `leaned`). READ on approved Desktop 05 beside the lab's turn 3 by one ruler (the outermost strong step of a row,
 * the median of 7 rows): the picture's middle stands at column 832.5 at row 200, 834 at row 300, 835 at row 350 and 836 to 837 from
 * row 525 down, where the lab's stood at 836.65 all the way: 0 from the belly down, then 0.012 px a row to 3.9 px at row 200,
 * 4.1 px on the cap. Each half width is turn 3's times the picture's over what turn 3 drew at that row (the lab drew the shoulders
 * 1.3 to 2.4 px a side wide). THE CAP by eye at 6 to 1: a smooth round dome, its top at row 165.3 about column 832.5, half widths
 * 7, 11.6, 17, 22.5 and 27 px at rows 166.5, 168, 172, 180 and 190; turn 3's cap stood 3 px too high with a flat top and a neck.
 * TURN 5 (the lead's ruling of Dec 10, 2026, 5:08 PM MT): `marks.pieceShare`: a mark is made of short lengths, none longer across
 * than this share of the box's width (4.5 px on Desktop: a short mark in 4, a long one in 7), each joint ON the body's face. Before,
 * a mark was one straight bar between its two ends on the face, so its middle stood under the face (at the belly about
 * 1.3 px on a short mark and 3 px on a long one) inside the water. A starting number.
 * TURN 6 (the lead's ruling of Dec 10, 2026, 7:55 PM MT, point 8, and the GO of 8:14 PM MT): THE FILL AS STRUCTURE. The two bodies
 * no longer meet at the level: THE SHELL is the WHOLE drop, floor to cap, and THE WATER is a body INSIDE it, drawn after it by the
 * glass's own option `inside` (a body drawn only where one that wrote its depth stands before it). `wall`: the water's outline is
 * the shell's set in along its own normal by the wall, stations [height as a share of the box's height, the wall as a share of the
 * box's width], straight between, the first's below and the last's above: 12 px at the belly and 16 px at the level on Desktop,
 * read on approved Desktop 05 (where the pale band beside the water falls by half). `meniscus`: the water's top rises to the wall,
 * by `riseShare` of the box's height (3 px) over the last `reachShare` of its width (10 px), in `steps` rings on a curve that
 * leaves the flat top level; read on approved Desktop 05 at 4 to 1. The bead and the gauge marks are a third body, drawn last.
 * Starting numbers. LAB TURN 7 (the lead's D432 of Dec 10, 2026, 8:39 PM MT): `rimLit`: the shell's dress names the glass's own
 * swollen lit rim (GlassDressOptions.rimLit, one share; the whole of GLASS.rimLit at 1), aimed at the unlit wall of the empty top;
 * the glass's own numbers are not touched. A starting number, not measured.
 */
export const DROP = {
  part: 'drop', levelValue: 'level', sides: 48, steps: 4, edgeShare: 0.002, beadShare: 0.0215, beadSteps: 8, rimLit: 1,
  wall: [[0.3376, 0.0401], [0.5193, 0.0535]], meniscus: { riseShare: 0.0055, reachShare: 0.0334, steps: 4 },
  marks: { count: 41, from: 0.2183, to: 0.778, longEach: 5, inShare: 0.0635, shortShare: 0.0585, longShare: 0.1003, hairShare: 0.0033, sides: 6, pieceShare: 0.015 },
  outline: [[0.0294, 0.0, 0.0], [0.0349, 0.087, 0.0], [0.0422, 0.1455, 0.0], [0.0532, 0.1839, 0.0], [0.0807, 0.2722, 0.0], [0.1083, 0.3294, 0.0], [0.1541, 0.398, 0.0], [0.2, 0.4415, 0.0], [0.2459, 0.4722, 0.0], [0.2917, 0.491, 0.0], [0.3376, 0.4967, 0.0], [0.3835, 0.4906, -0.001], [0.4294, 0.4789, -0.002], [0.4752, 0.4582, -0.003], [0.5211, 0.4341, -0.004], [0.567, 0.406, -0.005], [0.6587, 0.3361, -0.007], [0.7505, 0.2559, -0.009], [0.7963, 0.2137, -0.0099], [0.8422, 0.1709, -0.0109], [0.8881, 0.1324, -0.0119], [0.9339, 0.097, -0.0129], [0.9468, 0.0876, -0.0133], [0.9651, 0.0729, -0.0136], [0.9798, 0.0552, -0.0136], [0.9872, 0.0378, -0.0136], [0.9899, 0.0227, -0.0136], [0.9921, 0.0, -0.0136]],
} as const;

/**
 * THE OPENING'S BLUE AS THE WORLD LAYS IT (./opening.ts; the lead's ruling D578, OP01 (1)): the part's name, the pass it is
 * drawn in (the last draw of it), the colour it is made for (the icon's deep blue, `OPENING_BLUE` of src/motion/settings.ts,
 * as bytes), and `scene`: the light, at an exposure of 1, that the last pass shows as that colour (MEASURED, the stage's
 * sheet says how: the card drawn, the picture read, the light corrected until the picture is the colour).
 */
export const OPENING_LAID = { part: 'opening-blue', pass: 'behind', colour: [0x0b, 0x1f, 0x4a], scene: [0.01082, 0.01567, 0.05691] } as const;
