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
} as const;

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
    depthAcross: 2.5, tileShare: 0.4, noise: 1, bright: 27, cover: 0.94, sun: 0.35, fill: [0.3, 1.6, 0.1], rimSoft: 0.3, facet: 0.6, billow: 1.0, shade: 0.8,
  },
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
  linesLevel: 1.5,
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
   * is 43). `absorbPerM`: its glass's own colour, what a metre of it takes (the picture's dish is near black with one bright lip).
   */
  base: { sides: 48, steps: 10, square: 0.6, lipShare: 0.93, floorShare: 0.86, sunkShare: 0.3, tallShare: 1.25, absorbPerM: [60, 56, 48] },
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
 */
export const STAR = {
  part: 'moon-stars', points: 8, up: 1.31, down: 1.2, diagonal: 0.75, wide: 0.22, wideDiagonal: 0.143, deep: 0.7,
  dress: { edgeCoverPx: 1, reachM: 0.02, absorbPerM: [0, 0, 0], rimThin: 6, rimTint: [1.05, 1.2, 1.5], rimFar: { rgb: [1.3, 1.3, 1.35], share: 1 } },
  core: { rgb: [0.3, 0.32, 0.36], radius: 0.015, amount: 30, swell: 0.15, sharp: 8 },
  line: { edge: 0.2, ridge: 0.16, graze: 0.08, light: [-0.6, 0.8], turn: [0.3, 0] },
  face: { lit: [0.37, 0.45], shade: [0.45, 0.41] },
  heart: { share: 0.16, lift: 0.03 },
} as const;

/**
 * TONIGHT'S RIBBON (LAB, cell ribbon; the lead's order of Dec 10, 2026, 3:54 PM MT; kit/spec/MOTION.md 7.3 and line 1417):
 * one round tube of clear glass through the stage's pieces, ONE mesh. `part` its part; `sides` the points round its section;
 * `steps` how many rings stand between two pieces' joints, on a smooth line through the joints, so the tube has no corner.
 * Its dress is the rod's, as it stands. Starting numbers.
 */
export const RIBBON = {
  part: 'ribbon', sides: 24, steps: 4,
  /**
   * THE GOLD AT THE SUNRISE END (kit/spec/MOTION.md 7.3: "Gold begins where sunrise (5:32 AM) falls on the line"; "The gold glow at
   * the sunrise end rises and falls by 5%, once per loop"), a first form (the lead's order of Dec 11, 2026, 1:13 PM MT). It is light
   * inside the tube's own glass, by the dress's own lights (src/world/glass/dress.ts, `inner`): no body, no draw and no shader text
   * of its own. `part`: the stage's object that says where the sunrise falls (src/scenes/tonight/index.ts, `tonight.sunrise`).
   * `bands`: the lights, end to end from there to the tube's east end (the dress takes 8 at most). `radius`: a light's soft radius
   * in times of the tube's. `amount`: the last band's; the first is `least` of it and the ones between rise evenly, so the gold
   * grows toward the morning. `swell`: the rise and fall, once a loop. `rgb`: its own colour (it glows: kit/03-METHOD.md line 73).
   * Starting numbers, read by eye on approved Desktop 02.
   */
  glow: { part: 'sunrise-glow', bands: 8, radius: 1.5, amount: 2.4, least: 0.2, swell: 0.05, rgb: [1, 0.62, 0.24] },
} as const;
