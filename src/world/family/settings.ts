// Named settings of the small family: the row of plates and the icons over them (kit/03-METHOD.md part 11,
// kit/spec/MOTION.md 2.5, 4 and 7.2). Sizes the kit names by a config key come through the stage, never from here.

/**
 * The code an icon object shows where the stage hands it none (the day's value absent: a place met before its values, src/capture/drawn.ts "missing"): no code of the 39, so nothing is drawn over the
 * plate and the plate stands alone. Until Dec 11, 2026 a flagged stand-in stood here (the showcase moment's seven codes, TODAY to WED, kit/sheets/rainbow.md 4.8: rain, sun, sun and cloud, sun, thunder,
 * rain, sun and cloud), from before the stage passed `day[d].icon`: a visitor whose place had no values yet saw a week of weather nobody had forecast. Ended by Brandon's order of that day.
 */
export const NO_CODE = 'none';
/** The row's most: seven plates and seven icons (kit/spec/MOTION.md 2.5; the table's cap of medium objects on screen, BUDGET.medium.onScreen). */
export const ROW_DAYS = 7;


/** Lead's ruling D77: the picture wins over METHOD part 1's word "light" on Desktop and iPad. Medium bodies are drawn at grade `full`; bodies drawn 48 CSS px wide or less stay `light`. */
export const GRADE = { medium: 'full', small: 'light' } as const;
/** READ in src/world/glass/shaders.ts: a shell is bent by a ball of at least this radius, metres (GLASS.floorM), whatever radius a mesh gives. The family's cloud lobes are all smaller, so a tinted shell's wall is reckoned from it. */
export const GLASS_FLOOR_RADIUS_M = 0.02;
/**
 * The small bodies' glass (lead's ruling D80): what the family tells the one glass of its solids.
 * floorM: the least radius a face is bent by, under the smallest body here (a drop's neck at the small size), so every
 *   ray, drop, ball and rim bends by its true radius.
 * flatRadiusM: the radius a flat face is given, so the glass reads it as a slab's face and not as a ball's.
 * fingerReachM: how far behind a ray, a drop or the bolt the leaving ray is landed on the picture (a starting number:
 *   about ten of the body's own widths, so a clear finger shows the water that stands round it, bent).
 */
/** `edgeCoverPx`: over how many pixels at its outline a small body fades into what is behind it (its own cover; the lead's D127 item 4, the stair-steps). */
/** glint: the small bodies' own glass highlight (the lead's order of Dec 5, 2026, 10:52 PM MT, item 1: "the small bodies and
 * their plates take glass highlights"): the sun of light() mirrored on a body's outer face, with a gain and a tightness
 * (the large cloud's own are 30 and 400; a small body's face is a few pixels wide, so its highlight is wider and its
 * gain lower). The line in the glass is agreed with the world's builder (10:56 PM MT); gain 0 is the picture before. */
// The lead's ruling of Dec 5, 2026, 11:24 PM MT ("on iPhone the warm edge light spreads past the cloud's outline as a soft halo; keep it
// inside the body's edge"): glintSmall, the glint of a body at the small size, with a lower gain so the edge does not bloom past the outline.
export const SMALL_GLASS = { floorM: 0.0002, flatRadiusM: 100, fingerReachM: 0.06, edgeCoverPx: 1.5, glint: { gain: 400, tight: 60 }, glintSmall: { gain: 120, tight: 60 } } as const;

/**
 * How a forming body's vapour looks on the family's bodies (the glass's `arrival`, kit/spec/MOTION.md 9.1; fault 115, the lead's order of Dec 6, 2026, 6:51 AM MT: "a flat,
 * bright, saturated periwinkle cut-out ... paper, not vapour"; wanted: never brighter than the body's own finished glass or the sea's lit streaks beside it, no more
 * saturated than the finished glass, a thin pale grey with the sky's cast of that instant, the plate's rim and the icon's outline read through it, soft-edged). The cause,
 * read in the glass's text: with none named the vapour's colour is the glass's `milkFill` at half, 63 of light()'s zenith to 0.0105 of its horizon and 0.084 of its sea, so
 * the zenith's blue alone, and it hides 0.7 of what is behind. `cover`: the most it hides. `fill`: its shares of light()'s zenith, horizon and sea. `sun`: the sun's share
 * on the side that looks to it. `spread`: how soft the gathering's and the clearing's fronts are. By trial on the film's frames 5876 to 5888, Dec 6, 2026, 6:55 to 7:02 AM MT,
 * three rounds: each term alone at full cover on frame 5880 (the zenith at 63 reads 132, 165, 217 of 255 on a forming sun, the horizon at 0.5 reads 54, 58, 83, the sea at 2
 * reads 2, 1, 1, the sun at 0.35 reads 114, 72, 26: the grey with the sky's cast is the zenith's blue with the sun's warm, the sea gives nothing); then cover 0.3 to 0.5 with
 * the zenith at 8 to 19 and the sun at 0.35 to 0.6 (the zenith at 8 with the sun at 0.6 is salmon, at 19 with 0.35 still lavender); then spread 2 and 3; then, at 7:13 AM MT,
 * cover 0.28 with the zenith at 12, the horizon at 0.2 and the sun at 0.5: a forming sun reads 89, 77, 99 and a forming plate 109, 95, 102 on frame 5880, where the sea's
 * lit streaks beside the row read 120, 99, 115 at their brightest hundredth. What numbers do not give: the vapour's cover is the same on a face and on its outline, so the plate's rim and a body's
 * creases are not read in it (the glass's text, shaders.ts SMALL_ARRIVAL: `arrLit` and `gather` carry no term by the facing but the fronts' own).
 */
// The lead's ruling of Dec 6, 2026, 7:54 AM MT (fault 115: SAT's cloud is vapour at 5883 and glass at 5884, "a turn inside one frame is a pop"; the clearing is to take 8 frames
// or more). MEASURED on the film's frames 5878 to 5888, Desktop, SAT: the stage hands the glass 0.11, 0.27, 0.42, 0.56, 0.70, 0.83, 0.95 on 5879 to 5885 (whole at 5886), seven
// frames; at spread 2 the body was all vapour to 5883 (glass 0.70) and glass at 5884; at 0.7 all vapour to 5881 and glass at 5883; at 0 it clears from 5879 to 5885, every frame
// a step. The cause, read in the glass's text (shaders.ts SMALL_ARRIVAL): the front's place on a body is `max(dot(N, V), 0.0)` with V from the eye to the point, which is 0 on
// every face turned to the eye, so no front runs from the core outward: the spread only holds the whole body back to the last 1 / (1 + spread) of the stage's ramp (a third at 2).
// So `spread` is 0 until the glass's line reads the facing (the arrival's block is the lead's to license): the clearing then takes the whole of the stage's ramp for the glass.
export const ARRIVAL = { cover: 0.28, fill: [12, 0.2, 0] as readonly [number, number, number], sun: 0.5, spread: 0 } as const;
/** The plates' own: the same vapour, gathered by the facing and not from the rim inward (with a radius the plate's middle stood open as a dark hole, the sea showing through,
 *  for four to six frames at spread 2: frames 5875, 5879, 5881, 5883 of the first fitted strip), and a sharper front, so the rim turns to glass while the top is still vapour. */
// Dec 6, 2026, 8:45 AM MT: with the icons at spread 0 a plate at 1 was still vapour two frames after its icon was glass (frames 5881 and 5882 of SAT); at 0 the two clear in step.
export const ARRIVAL_PLATE = { ...ARRIVAL, spread: 0 } as const;

/** The icon codes this piece builds (kit/spec/SCREENS.md): the sun, the sun behind a cloud, a cloud with drops, a thunder cloud with a bolt. */
export const BUILT_CODES = ['I01', 'I03', 'I12', 'I17'] as const;
export type BuiltCode = (typeof BUILT_CODES)[number];
/** The codes the family builds for a plate besides `BUILT_CODES`. The small things' drawer (src/world/small/) reads `BUILT_CODES` and takes every code in it from the family whole;
 * I09 on the ring and in the lists is the small things' own (its moon with the gleam), so I09 is named here and not there: on a plate it is the family's, elsewhere it stays theirs.
 * I19 (Thunderstorm at night, `THUNDER_NIGHT`) likewise: on a plate the family's, in two draws. I37, I38 and I39 (the half, the gibbous and the full moon, `MOON_BALL`): on a plate the family's, in two draws. */
export const PLATE_CODES = ['I09', 'I19', 'I37', 'I38', 'I39', 'I02', 'I04', 'I05', 'I08', 'I10', 'I11', 'I13', 'I14', 'I15', 'I18', 'I20', 'I27', 'I25', 'I16', 'I21', 'I24', 'I28', 'I29', 'I30', 'I31', 'I32', 'I33', 'I22', 'I23', 'I26', 'I34', 'I35', 'I36'] as const;
/**
 * GROUP 1 OF THE 28 (the lead's ruling of Dec 7, 2026, 10:13 AM MT: "a row of shares each as I03 and I09"): a cloud with one body behind it, all of bodies that stand. A row: the share of the span of the body behind,
 * then the cloud's. Which body stands behind is the row's place name in `PLACES`: `sun` (I01's sun), `moon` (I06's crescent, its own pearl, not I09's clear one), `back` (I17's dark cloud). FIRST MAKING, by eye and
 * by measure on the five approved platform pictures at their full 2,816 px (span 860 px: 0.68 of the plate's 1,267; +-10 px): I02 the sun's tips 650 across, the cloud 375 wide; I04 the cloud 955 (over the span: 1
 * here), the sun's tips 490; I05 the front cloud 960, the back one about 560 (0.62 of the span: 0.5 was a small dark cloud beside the front one, not behind it); I08 the crescent's outer circle 730 across, the cloud 455; I10 the cloud 870, the crescent's circle 450.
 * THE SUNS' SHARES TIMES 0.9 (Dec 8, 2026, 7:55 PM MT; my own fault in head b2ada391, found by the trios' bound at the small word): a sun's share here is its whole width, and `SUN.ballShare` went from 0.27 to
 * 0.30 of it with `aloneShare` and `behindShare` lowered to keep I01's and I03's balls; these rows were not lowered, so their balls stood a ninth larger than their pictures' (I18: the ball 126 px where the
 * tips are 246). Lowered as those two were (0.27 over 0.30): I02 0.76 to 0.684, I04 0.52 to 0.468. The ball is the measured one again; the rays' far end is the row's (medium) or the measured one (small).
 */
export const PAIRS: Readonly<Record<string, readonly [number, number]>> = { I02: [0.684, 0.44], I04: [0.468, 1], I05: [0.62, 0.92], I08: [1, 0.53], I10: [0.58, 0.95] };
export type PlateCode = BuiltCode | (typeof PLATE_CODES)[number];
/**
 * GROUP 2 OF THE 28, THE RAIN FAMILY (the lead's ruling of Dec 7, 2026, 12:47 PM MT, (d): "rows of shares and places"): I12's cloud with other drops under it. A row: its lanes (I12's meaning, `DROPS.lanes`:
 * x and reach in shares of the span, `start` in cycles after the first lets go, `head` of I12's widest), and what differs from I12: `bead`, round beads of this radius in place of drops (drizzle, MOTION 4.4
 * `beads`); `leanDeg`, the drops lean this far from upright, their heads to the left ("slanted as drawn"); `bright`, the share of the white cloud's light its vapour returns (heavy rain's dark vapour).
 * FIRST MAKING, by measure on the approved platform pictures at their full 2,816 px (+-10 px; the cloud 820 px wide in both):
 *   I11: six beads 77 px across; three with their tops at the cloud's foot, 0.174 left, 0.009 left and 0.171 right of its middle, and three lower, 0.156 to 0.207 of the width under the foot, 0.228 left,
 *   0.063 left and 0.113 right. Read as three beads that hang and three on their way down: the lower three let go 0.66 to 0.7 of a cycle before the first, so in the pose of the stills they are a third of the way down.
 *   I13: five drops, their middles 0.206 left, 0.114 left, at the middle, 0.113 right and 0.212 right; 153, 211, 260 (cut by the plate), 196 and 171 px long (I12's longest: 0.33 of the width); heads about 47 px
 *   across (I12's widest: 78); they lean about 16 degrees, heads to the left. The vapour is dark grey where I12's is pale (`bright` by eye).
 * The beat is I12's for all (`DROPS.cycles`): the kit's own lane periods wait for the lead's word on I12's (his fault of Dec 7, 2026, 1:14 PM MT, 6).
 */
export const RAINS: Readonly<Record<string, { lanes: readonly { x: number; start: number; reach: number; head: number; flake?: number }[]; bead?: number; leanDeg?: number; bright?: number; flake?: number; cloud?: number; clear?: boolean }>> = {
  I11: { lanes: [{ x: -0.009, start: 0, reach: 1, head: 1 }, { x: -0.174, start: 0.1, reach: 1, head: 1 }, { x: 0.171, start: 0.2, reach: 1, head: 1 }, { x: -0.063, start: 0.68, reach: 1, head: 1 }, { x: -0.228, start: 0.66, reach: 1, head: 1 }, { x: 0.113, start: 0.7, reach: 1, head: 1 }], bead: 0.047 },
  I13: { lanes: [{ x: 0.002, start: 0, reach: 1.09, head: 0.6 }, { x: -0.114, start: 0.05, reach: 0.88, head: 0.6 }, { x: 0.113, start: 0.1, reach: 0.82, head: 0.6 }, { x: -0.206, start: 0.15, reach: 0.64, head: 0.6 }, { x: 0.212, start: 0.2, reach: 0.72, head: 0.6 }], leanDeg: 16, bright: 0.45 },
  // THE GUEST CODES' OWN BODIES, GROUP 1 (the lead's order of Dec 11, 2026, 4:04 PM MT, D516: every code its own body; first forms, by eye on the approved platform pictures at a quarter size).
  // I20 Snow: the white cloud with three flakes under it (`flake`: a flake's height as a share of the span; a lane's drop is a flake, `FLAKE`), each in its own time.
  I20: { lanes: [{ x: -0.2, start: 0, reach: 1, head: 1 }, { x: 0.01, start: 0.36, reach: 1, head: 1 }, { x: 0.2, start: 0.7, reach: 1, head: 1 }], flake: 0.17 },
  // I16 Rain with a rainbow: the grey cloud with three hanging drops of unlike lengths, and the bow behind its right shoulder (`BOW`).
  // `cloud`: the cloud's width as a share of the span where it is not I12's (the picture's cloud and bow together are 1.16 spans wide: both are drawn at 0.76 of the picture's, so the bow ends at the span's edge).
  I16: { lanes: [{ x: -0.3, start: 0, reach: 0.8, head: 0.8 }, { x: -0.14, start: 0.36, reach: 1.15, head: 0.9 }, { x: 0.01, start: 0.7, reach: 0.75, head: 0.8 }], bright: 0.6, cloud: 0.7 },
  // THE LAST SIX OF THE GUEST CODES (the lead's word of Dec 11, 2026, 5:35 PM MT: so that no code stands on the stand-in row), first forms, by eye on the approved cuts at a quarter size.
  // I22 Rain and snow: the white cloud with a hanging drop at each side and a flake between them (a lane's own `flake`: that lane's drop is a flake of this height); `clear`: the drops are clear glass, not
  // the rain rows' smoke. I23 Sleet: the white cloud with three round beads of clear glass, two under its foot and the third lower between them (as I11's lower three: it lets go two thirds of a cycle before).
  I22: { lanes: [{ x: -0.18, start: 0, reach: 0.85, head: 0.85 }, { x: 0, start: 0.36, reach: 1, head: 1, flake: 0.3 }, { x: 0.18, start: 0.7, reach: 0.85, head: 0.85 }], clear: true },
  I23: { lanes: [{ x: -0.1, start: 0, reach: 1, head: 1 }, { x: 0.12, start: 0.12, reach: 1, head: 1 }, { x: 0.01, start: 0.66, reach: 1, head: 1 }], bead: 0.068, clear: true },
};
/** I20's flake (geometry.ts, `flakeMesh`), in shares of its half height: an arm's radius at the middle and at its point, a twig's at its root, the twigs' lean off the arm, and for each size the pairs of twigs, [where on the arm, how long]; how many points round a tube; its depth toward the eye as a share of its width.
 * One pair of twigs an arm: with two pairs and six points round, three flakes and the cloud were 7,700 triangles for the table's 6,000 (MEASURED, tests/family-guests.test.ts); small, bare arms of three points round (with a pair of twigs and four points, 2,228 for the table's 1,200). */
export const FLAKE = { arms: 6, footShare: 0.12, tipShare: 0.06, twigShare: 0.09, twigDeg: 58, twigs: { medium: [[0.5, 0.34]], small: [] as readonly (readonly [number, number])[] }, around: { medium: 5, small: 3 }, depth: 0.6,
  // I32's one large flake, the approved cut's form (Free cold 512x512, MEASURED by eye at twice its size, Dec 12, 2026, 1:20 PM MT; shares of half the flake's height): arms as wide at the tip as at
  // the hub, about 0.10 (ours fell from 0.12 to 0.06 and stood as a thin star); two pairs of twigs an arm, a short pair near the hub (at 0.22, 0.18 long) and a long pair half way out (at 0.5,
  // 0.33 long), each about 0.065 thick in the cut; at 0.065 ours stood at under half the arm's width beside the cut's two thirds (one still, 1:21 PM MT), so 0.08. The medium scale's alone (geometry.ts, `flakeMesh`).
  large: { footShare: 0.105, tipShare: 0.095, twigShare: 0.08, twigTip: 0.07, twigs: [[0.22, 0.18], [0.5, 0.33]], around: { medium: 8, small: 8 } } } as const;
/** I27 Fog: the cloud's width as a share of the span and its vapour's share of the light; the three bars under it, each [its middle across, its height, its length] in shares of the span about the icon's middle; a bar's thickness; the points round one; its pale body (as the bolt's: one even mass). */
export const FOG = { cloudShare: 0.86, bright: 0.55, bars: [[-0.05, -0.2, 0.52], [0.09, -0.285, 0.46], [-0.04, -0.37, 0.56]], thickShare: 0.052, around: { medium: 10, small: 6 } } as const;
/**
 * I25 Windy: three ribbons of clear glass. A ribbon: from its tail to where its curl begins (shares of the span about the icon's middle), the curl's radius (over 0 it winds upward, under 0 downward), and how far
 * its line bows (`sag`). `thickShare`: a ribbon's thickness; `tailShare`: its tail's, as a share of that, swelling to whole by `swellBy` of the line; `endShare`: its inner end's; `turns`: how far the curl winds;
 * `curlIn`: the curl's last radius as a share of its first; `depth`: its depth toward the eye as a share of its width.
 */
/**
 * THE GUESTS' WEIGHT AT ROW SIZE (the lead's term of Dec 11, 2026, 6:10 PM MT, D543: "at row size they are thinner and paler than main's flat guests, clearly so on iPhone (I32 reads as a thin star and a
 * line)"). At the small scale (an icon 48 CSS px and under: iPhone's week row, the hours list) a guest's thin bodies (ribbons, strands, bars, icicles, a spiral's arms, the large flake's arms, the small
 * thermometer) are `thick` times as thick as their settings say, and their pale bodies cover `cover` times as much. At the medium scale they are as their settings say.
 * Dec 12, 2026: Haze's two bars and the small thermometer stand at the approved cuts' own thickness at both scales (`HAZE`, `THERMO`), so `thick` is not laid on them; their bodies' `cover` is.
 * So Smoke's strands from 1:55 PM MT that day (`SMOKE`: 0.10 of the span, the cut's): at 1.45 times that they hid the sun on iPhone's week row (LOOKED AT, 3 px a CSS px).
 */
export const SMALL_WEIGHT = { thick: 1.45, cover: 1.6 } as const;

/**
 * THE GUESTS' RIGID MOVES (kit/spec/MOTION.md, the icons' table; the lead's 5:35 PM MT, Dec 11, 2026 logged "bars slide" for the round after the 18 were built). Until Dec 12, 2026 these icons stood
 * still. `bars` (I27 Fog, I28 Haze): "The frosted bars slide sideways by ±0.03 m (start), each bar opposite to its neighbour", one cycle a loop; small: "The bars slide"; reduced motion: "Half the
 * distance". The kit's 0.03 m is told as a share of the span as the cloud's slide is (`CLOUD.slideShare`: the kit's icon is 0.6 m). `crystal` (I32 Cold's one large flake): "turns as one rigid piece
 * by 60 degrees per loop. It has six arms alike, so 60 degrees closes the loop"; reduced motion: off. `spiral` (I34 Hurricane, I35 Tropical storm): "turns as one rigid piece, counter-clockwise seen
 * from above, half a turn per loop. It has two arms, so half a turn closes the loop"; reduced motion: "Stops turning". Each is a place told to the draw: no mesh, no dress and no program is made by a
 * move. `funnel` (I33 Tornado): "The ribbed glass funnel turns about its own axis as one rigid piece, one full turn per bar (start), and tilts ±3 degrees about its top, once per loop"; "2 turns per
 * loop"; reduced motion: "1 turn per loop, no tilt". Counter-clockwise seen from above, as the spiral, so the coil's ridge is seen to climb. Its lean is no longer in its mesh (turned so, the point
 * swung round): the mesh stands upright and the drawer leans it about its mouth (TORNADO.bend), then turns it about its own line. NOT YET: the mist that creeps along each bar, the vapour that flows
 * inward along the spiral's arms, the dark vapour turning with the funnel.
 */
export const GUEST_MOVES = {
  bars: { slideShare: 0.03 / 0.6, cycles: 1, reducedShare: 0.5 },
  crystal: { turnsPerLoop: 1 },
  spiral: { turnPerLoop: 0.5 },
  funnel: { turnsPerLoop: 2, reducedTurns: 1, tiltDeg: 3, tiltsPerLoop: 1 },
} as const;

/**
 * The gloss of the guests' pale bodies (the lead's 7:03 PM MT, Dec 11, 2026: "the approved cuts are glossy glass with vapour; ours are thin pale matte outlines"; a first step on the guests most seen
 * in the week's rows: I25's ribbons, I27's bars). A pale body took the cloud's dull glint (`CLOUD.glint`, gain 10), the glass's plain sheen and one bright line round its outline, so it stood
 * as a matte white shape. `glint`, `sheen`: the sun's glint (medium scale alone) and the sky's mirror on the face. `ribbon` (clear glass in the approved I25): a thin body (`cover`, times the cover it
 * had), a lower and finer outline (`rim`, `rimThin`), and a soft bright band along the ribbon's middle (`tube`: half way in, a fifth of the face wide). `bar` (frosted rods in the approved I27): a
 * fuller body, hardly any outline, the same band a little brighter. BY EYE on Desktop's row at 1.5 times, 16 trials in four sheets (8:44 to 8:54 PM MT): a band over 2 or a glint of 400 bloomed a white
 * haze past the outline; a line at the outline alone (`inShare` 0.3, `wideShare` 0.08) stood as two thin white outlines. STILL NOT THE PICTURE'S: no dark inner edge, no bent picture of the sky in
 * the body, no bubbles; I20's flakes took nothing seen from a glint and a sheen and are as they were; I21's ribbons under `ribbon` stood as flat pale bands beside the clear tubes they are, and are as they were.
 */
export const GLOSS = {
  glint: { gain: 120, tight: 200 }, sheen: 12,
  ribbon: { blur: 0.15, tube: { inShare: 0.5, amount: 1, wideShare: 0.2 }, cover: 0.3, rim: 10, rimThin: 3 },
  bar: { blur: 0.4, tube: { inShare: 0.5, amount: 1.5, wideShare: 0.2 }, cover: 0.8, rim: 3 },
} as const;
/**
 * THE WEEK'S ICONS BY NIGHT (the showcase's line of Dec 11, 2026, 3:41 PM MT: "the dark storm clouds on the week's plates are dim to unseen on the dark sky"; the same fault as the ring's dark
 * night moon, closed there on Dec 8 by the glass's own line). A body of the family with no light of its own (no fire, no moon's light, no bolt's) has the glass's own line (`rimTimes`: light()
 * alone with a named multiplier, no lamp, no light added, no shader text) this many times from the sun `fullDeg` under the horizon downward, falling evenly to exactly 1 at the horizon: by day and
 * at dusk nothing changes. A number for each scale: the small dress answers less. A sun, a moon and a bolt stand as they stood. MEASURED by eye on iPhone, partly_cloudy_night, frame 600: at 4 the thunder cloud's and the
 * rain cloud's outlines read as pale lines where at 1 they were unseen; I09's small clear cloud does not answer (at 4 and at 12 it stood the same faint outline: its line is already at 90 and is thin): STILL WRONG there.
 * THE MEDIUM'S NUMBER (the water's find of Dec 11, 2026, 9:12 PM MT, passed on by the tools: "a white glow round the 5th to 7th small sculptures" on Desktop under the northern lights): at 3 the clouds'
 * line went over the bloom's threshold under the lit sky and each cloud stood in a white halo (MEASURED on Desktop's 6th day, mean of 255 over one crop: 66.9 at 3, 61.1 at 1.6, 59.7 at 1.3; 54.8 on the
 * tree before this number was). At 1.3 the halo is gone by eye; on the dark night sky the storm cloud's outline reads at 1.3 as it did at 3 (the same crop: 16.8 for 17.7; 16.7 before): the medium's
 * outline was seen there from the first, the fault was the small's. The small's number stays (iPhone under the northern lights: bright outlines, no wide halo, seen once).
 */
export const NIGHT_RIM = { medium: 1.3, small: 4, fullDeg: -6 } as const;
/** How far it is night at a height of the sun (`NIGHT_RIM.fullDeg`): 0 from the horizon up and where no height is told, 1 from `fullDeg` down. */
export const nightShare = (sunDeg: unknown): number => (typeof sunDeg === 'number' && Number.isFinite(sunDeg) ? Math.min(1, Math.max(0, sunDeg / NIGHT_RIM.fullDeg)) : 0);
export const WIND = {
  ribbons: [
    { from: [-0.2, 0.115], to: [0.2, 0.1], curl: 0.075, sag: 0.02 },
    { from: [-0.5, 0.03], to: [0.3, -0.03], curl: 0.1, sag: 0.035 },
    { from: [-0.36, -0.075], to: [0.16, -0.15], curl: -0.07, sag: 0.03 },
  ],
  thickShare: 0.066, tailShare: 0.22, swellBy: 0.55, endShare: 0.55, turns: 0.95, curlIn: 0.42, depth: 0.7,
  /** The ribbons' faint pale body, as a share of the bolt's own cover: as clear glass alone, 0.05 thick, they were next to unseen over the sea on Desktop's row (MEASURED by eye, Dec 11, 2026, 4:27 PM MT). */
  cover: 0.45,
  lineSteps: { medium: 10, small: 5 }, curlSteps: { medium: 22, small: 10 }, around: { medium: 8, small: 5 },
} as const;
/**
 * THE LIGHT THAT RUNS ALONG THE RIBBONS (Dec 12, 2026; kit/spec/MOTION.md, the icon parts' table, `ribbons`: "Light and fine bubbles run through the rigid glass wind ribbons from tail to curled
 * end. Passes per loop step with the forecast wind of that hour or day: 2 passes up to 7 mph, 4 from 8 to 18 mph, 8 from 19 mph", reduced motion "1 pass per loop"; `grains` (Dust): "As
 * `ribbons`"; the icons' table: I21 "`ribbons`, 8 passes per loop", I25, I26 and I30 "Light runs along the ribbons"). Until then the ribbons of I21, I25, I26 and I30 stood dead on the week row
 * and on Today, where the list's and the ring's (src/world/small, its GLEAM.wind) had the light. One band of light inside each ribbon on its middle line, tail to curl, lying the way the ribbon
 * runs there; each ribbon `lag` of a pass behind the one before it; it swells in at the tail and out at the curl's end, so a pass's end is no cut. Its colour is the body's sun of light(), no
 * number of its own (the glass's `inner` without `own`), as the small icons' is: where light() is dark it is dark. `passes`: the kit's steps by the wind; `noWind` where no wind is told (the
 * middle step); `blizzard`: the kit's count for I21. `amount`, `radius` and `half` (half the band's length; shares of the span): the small icons' numbers (amount 1) to begin with; at 1 a band's middle stood a blown white patch on the pale ribbon of Today's I25 on Desktop (six stills, Dec 12, 2026, 10:24 AM MT), so 0.7.
 * The wind read is the frame's, the hour's (the small icons read the same): a day's own wind is not handed to the drawer. No mesh, no draw and no dress is made by it.
 * NOT YET: the fine bubbles in the ribbons, the grains of I30, the vapour of I26's cloud streaming the way the ribbons run.
 */
export const RIBBON_RUN = {
  passes: [{ upToMph: 7, passes: 2 }, { upToMph: 18, passes: 4 }, { upToMph: Infinity, passes: 8 }],
  noWind: 4, blizzard: 8, reduced: 1, lag: 0.17, amount: 0.7, radius: 0.045, half: 0.07,
} as const;
/** A set of ribbons as `ribbonsMesh` reads one (geometry.ts): `WIND`'s shape of row. */
export interface RibbonSet {
  readonly ribbons: readonly { readonly from: readonly [number, number]; readonly to: readonly [number, number]; readonly curl: number; readonly sag: number }[];
  readonly thickShare: number; readonly tailShare: number; readonly swellBy: number; readonly endShare: number; readonly turns: number; readonly curlIn: number; readonly depth: number;
  readonly lineSteps: Readonly<Record<'medium' | 'small', number>>; readonly curlSteps: Readonly<Record<'medium' | 'small', number>>; readonly around: Readonly<Record<'medium' | 'small', number>>;
}
/**
 * THE GUEST CODES' OWN BODIES, GROUP 2 (the lead's order of Dec 11, 2026, 4:04 PM MT, D516), first forms, read by eye on the four approved cuts.
 * I21 Blizzard: the white cloud up and left, three ribbons sweeping down to the right from under it (`ribbons`, `WIND`'s shape of row, cut less fine: the cloud and three flakes leave them few triangles),
 * and three flakes where the picture has them, [across, up, height] in shares of the span.
 * `ride` (kit/spec/MOTION.md, the icons' table, I21: "`ribbons`, 8 passes per loop. The 3 flakes ride the ribbons from tail to curl, turning as they go"; small: "Light runs along the ribbons"; until
 * Dec 12, 2026 the three flakes stood still): each flake rides its own ribbon's line from the tail under the cloud to the curl, `perLoop` rides a loop (the ribbons' passes), each flake a third of a
 * ride behind the last. The picture's place is a point of each ride: a flake the picture has beyond its ribbon's curl rides the line in `lineShare` of the ride, is thrown from the line's end through
 * its place and `past` as far again; a flake the picture has on its ribbon rides the line, lifted to pass through its place. It grows from nothing over the first `grow` of the ride and thins to
 * nothing over the last `fade`, so it is whole at its place; it rolls the way it goes, `turns` of a turn a ride. At the small scale and under reduced motion the flakes stand at the picture's places.
 * No mesh, no dress and no program is made by the ride: a place for each flake of the one draw. NOT YET: the running light.
 */
export const BLIZZARD = {
  cloudShare: 0.82,
  ribbons: {
    ribbons: [
      { from: [-0.3, 0.03], to: [0.06, -0.07], curl: 0.05, sag: -0.03 },
      { from: [-0.34, -0.03], to: [0.3, -0.2], curl: 0.06, sag: -0.05 },
      { from: [-0.3, -0.1], to: [0.08, -0.31], curl: -0.045, sag: -0.06 },
    ],
    thickShare: 0.062, tailShare: 0.3, swellBy: 0.5, endShare: 0.55, turns: 0.8, curlIn: 0.5, depth: 0.7,
    // MEASURED (tests/family-guests-2.test.ts): at 6, 10 and 6 round the icon was 6,224 triangles for the table's 6,000.
    lineSteps: { medium: 4, small: 3 }, curlSteps: { medium: 7, small: 5 }, around: { medium: 5, small: 3 },
  } as RibbonSet,
  flakes: [[0.17, -0.02, 0.17], [0.37, -0.1, 0.17], [-0.14, -0.22, 0.17]],
  ride: { perLoop: 8, lineShare: 0.7, past: 0.5, grow: 0.15, fade: 0.1, turns: 0.5 },
  /** The ribbons' pale body, as a share of the bolt's cover (as I25's). */
  cover: 0.45,
} as const;
/**
 * I24 Freezing rain: the grey cloud (its vapour's share of the light, as I12's row would say it) with five icicles hung from its underside, [across, length, root's radius] in shares of the span, their roots
 * at `top` (inside the cloud's foot). An icicle's radius falls by the power `taper` to `tipShare` of its root. Clear glass with a faint pale body.
 * `bead` (kit/spec/MOTION.md, the icons' table, `icicles`: "A bead of water runs down each clear icicle and leaves the tip as a `drip`. One icicle after another, lane period 2 beats"; "4 per icicle per
 * loop"; small: "One bright bead runs down the icicles in turn"; reduced motion: "One bead per loop"; until Dec 12, 2026 nothing ran on the week row or on Today): a ball of the drops' own clear glass
 * (no dress of another make, no light of its own), `across` of the span wide by the scale. `perLoop` beads a loop on each icicle, each icicle a fifth of the period after its neighbour; within a
 * bead's time it comes out at `from` of the icicle's length, whole by `swell` of its run, runs to the point ever faster (`ease`) by `runShare`, then lets go and falls `fall` of the span, thinning
 * to nothing from `thinFrom` of the fall. At the small scale one bead is out at a time, a fifth of the loop on each icicle in turn. Under reduced motion each icicle has one bead a loop, and at the
 * small scale the longest icicle alone (`reducedIcicle`). All five beads are one mesh and one draw. NOT YET: the ring where a bead lands, the bead's brightness at the small scale.
 */
export const FREEZE = {
  cloudShare: 0.86, bright: 0.6, top: -0.07,
  // By eye on Desktop's row, Dec 11, 2026, 5:18 PM MT: at roots of 0.03 to 0.042 and a cover of 0.35 the icicles were thin dark lines beside the guest's; roots half as wide again, the body paler.
  // MEASURED on the approved cut at 0.6 of its px, Dec 11, 2026, 5:40 PM MT (the lead's word of 5:35 PM: far thinner and shorter than the cut's five stout ones): the cloud 490 px wide; the five at -0.28, -0.15,
  // -0.02, 0.12 and 0.25 of that from its middle, 0.245, 0.26, 0.42, 0.25 and 0.265 of it long from the cloud's FOOT, 0.073, 0.061, 0.094, 0.061 and 0.073 of it wide at the root, each a plain cone. Ours had
  // their roots 0.11 of the span up inside the cloud (`top` 0.04), so only their thin lower parts showed. Now from the foot, the cut's places and lengths, the radii the cut's and 0.15 more for the row's size.
  icicles: [[-0.24, 0.22, 0.036], [-0.13, 0.23, 0.03], [-0.02, 0.37, 0.046], [0.1, 0.225, 0.03], [0.215, 0.24, 0.036]],
  taper: 0.9, tipShare: 0.1, steps: { medium: 5, small: 2 }, around: { medium: 8, small: 4 }, cover: 0.75,
  bead: { across: { medium: 0.04, small: 0.07 }, perLoop: 4, from: 0.08, swell: 0.2, ease: 1.6, runShare: 0.68, fall: 0.12, thinFrom: 0.35, reducedIcicle: 2 },
} as const;
/** I28 Haze: the sun (its width as a share of the span) with two pale bars across its lower half, [middle across, height, length] in shares of the span; a bar's thickness. The bars slide (GUEST_MOVES.bars, Dec 12, 2026). NOT YET: the core at half strength. */
// MEASURED on the approved cut (5:40 PM MT, the lead's word of 5:35 PM: thick white capsules wider than the sun): the long bar 1.88 of the sun's width and 0.054 of its own length thick, 0.19 of the sun's width
// under the ball's middle; the short one 0.355 of the long, 0.26 right and 0.38 under. So the span is the long bar's; the sun is kept larger than the cut's 0.53 for the row (0.66), the bars a little thicker,
// and their body covers more (`cover`, times the bolt's), so they read white and not grey.
// WRONG OF MINE in that reading (found Dec 12, 2026, 11:50 AM MT, the lead's fault row D543): 0.53 is the cut's BALL over its long bar and 0.66 was our WHOLE sun with its rays, so our ball stood at
// 0.6 * 0.66 = 0.40 of the span, three quarters of the cut's, and the bars' 0.054 was half their thickness. MEASURED again on the cut's own alpha (512 px, the long bar 434 px): the ball 229 px across
// (0.528), the sun with its rays 389 px tall (0.896), its middle on the long bar's middle; the long bar 46 px thick (0.105), its middle 31 px (0.071) under the sun's; the short one 193 px long (0.445),
// 45 px thick, its middle 0.18 right and 0.31 under. Now the cut's: the sun 0.88 (its ball 0.528), the bars the cut's at both scales (`SMALL_WEIGHT.thick` is not laid on them: 0.07 times it was 0.10).
// The ball is 0.264 of the span in radius, so the sun stands 0.2 behind and the bars 0.14 before (`PLACES.I28`; at 0.12 and 0.1 the larger ball came through the long bar, SEEN).
// NOT YET: the cut's long bar leans 2.4 degrees down to the right; ours lies level.
export const HAZE = { sunShare: 0.88, bars: [[0, -0.071, 1], [0.18, -0.31, 0.445]], thickShare: 0.105, cover: 2.6, glass: 0.75, around: { medium: 10, small: 6 } } as const;
/**
 * I29 Smoke: the sun with three strands of smoke rising across it, each [foot across, foot up, height, the wave's reach, which way it first leans, its hook's radius] in shares of the span; `waves` the
 * waves along a strand; its thickness, its foot's share of that (swelling to whole by `swellBy`), its hooked end's; the hook's share of a half turn. A grey pale body (`bright`, a share of the bolt's).
 * THE LIGHT THAT CLIMBS THE STRANDS (Dec 12, 2026; kit/spec/MOTION.md, the icon parts' table, `strands`: "Grey vapour climbs inside each rigid glass smoke strand, bottom to top, 2 climbs per loop",
 * small "A band of light climbs the strands", reduced motion "1 climb per loop"; the icons' table, I29: "Light climbs the strands"; the lead's word of Dec 11, 2026, 5:35 PM MT names the move). Until
 * then the strands stood dead on the week row and on Today, where the list's and the ring's (src/world/small, its SMOKE.climbs) had it. `climb`: a band of light inside each strand on its middle
 * line, foot to top, `perLoop` times a loop (`reducedPerLoop` under reduced motion), each strand `lag` of a climb behind the one on its left; it swells in at the foot and out at the top, so a climb's
 * end is no cut; `radius` and `half` (half the band's length) in shares of the span. `rgb`: its colour, a warm white, a number of its own as the kit's light is (the glass's `inner` with `own`; METHOD
 * line 73). TRIED FIRST with the body's sun of light() and no colour of its own, as the small icons' strands have it: at `amount` 1 and at 10 nothing showed on Now under kind=smoke at 1 PM (three
 * stills each, Dec 12, 2026, 9:53 and 9:56 AM MT), the smoke's sun of light() being near dark; with a colour of its own at 10 it stood blown white. `amount`: fit at deep night; the hour's share of
 * it is the moon's (`moonShare`, to `most` times), so the light times the picture's exposure is the same at any hour. No mesh, no draw and no dress is made by it.
 * NOT YET: the grey vapour inside the strands (the glass's), the sun's core dimming as each climb passes (the lead's ruling: no sun of the week row breathes).
 * THE CUT'S FORM (Dec 12, 2026, 1:50 PM MT; the lead's fault row: "the approved cuts are glossy glass with vapour; ours are thin pale matte outlines"). MEASURED on the approved cut's alpha and picture
 * (Free smoke 512x512, span 455 px): three thick wisps about 45 px across (0.10), each pointed at its foot and at its top, with no hook, a wave and a half along it; about the sun's middle the left
 * foot stands 0.088 left and 0.49 under and rises 0.70 (ours 0.48 and 0.69, to stay inside the span), the middle 0.077 right, 0.45 under, 0.905, the right 0.226 right, 0.46 under, 0.70; the sun with its rays 330 px across (0.72), its ball 185.
 * Until then: thin strands (0.07) of one wave from 0.42 under to 0.34 over with a hooked top, before a sun of 0.86. `tipFrom`: the share of its height from which a strand thins to its top's
 * `endShare`. Each strand now [foot across, foot up, height, the wave's reach, which way it first leans].
 * AT ROW SIZE (`small`; the lead's order of Dec 12, 2026, 2:37 PM MT, item d: "the wisps striped at row size"). SEEN on the live iPhone at the low level (4:29 PM MT): three wisps of a wave and a half,
 * each a pale middle between two bright rim lines with the gloss band down it, stood about 35 px wide as a comb of thin broken stripes. At the small scale a wisp is one plain pale body: one wave,
 * whole cover, no rim line, no gloss band, nothing seen through it, a little thicker than at the medium scale (`thickShare`), and all three lean the same way (`oneLean`): with the middle
 * wisp leaning against its neighbours, as at the medium scale, the three of one wave met and stood as a letter M (SEEN, iPhone live low, 5:12 PM MT).
 */
export const SMOKE = {
  sunShare: 0.74,
  climb: { perLoop: 2, reducedPerLoop: 1, lag: 0.17, rgb: [1, 0.8, 0.6] as readonly [number, number, number], amount: 0.5, radius: 0.04, half: 0.04, most: 64 },
  strands: [[-0.088, -0.48, 0.69, 0.04, 1], [0.077, -0.45, 0.905, 0.045, -1], [0.226, -0.46, 0.7, 0.04, 1]],
  waves: 1.5, thickShare: 0.1, footShare: 0.2, swellBy: 0.3, tipFrom: 0.6, endShare: 0.15, depth: 0.7, bright: 0.55, cover: 0.9,
  steps: { medium: 20, small: 10 }, around: { medium: 8, small: 6 },
  small: { waves: 1, thickShare: 0.11, oneLean: true, bright: 1, cover: 1, rim: 0, blur: 1 },
} as const;
/**
 * THE GUEST CODES' OWN BODIES, GROUP 3 (the lead's order of Dec 11, 2026, 4:04 PM MT, D516), first forms, read by eye on the four approved cuts.
 * I30 Dust: three thick ribbons (`WIND`'s shape of row) of tawny glass: `takes`, what a ribbon takes of the light across its own thickness, so its colour is light()'s through coloured glass (as the bow's bands).
 * NOT YET: the grains, the light that runs along the ribbons.
 */
export const DUST = {
  ribbons: {
    ribbons: [
      { from: [-0.14, 0.13], to: [0.14, 0.14], curl: 0.085, sag: 0.02 },
      { from: [-0.5, -0.04], to: [0.27, 0.0], curl: 0.105, sag: 0.03 },
      { from: [-0.3, -0.14], to: [0.2, -0.2], curl: 0.08, sag: 0.03 },
    ],
    thickShare: 0.095, tailShare: 0.18, swellBy: 0.6, endShare: 0.6, turns: 0.95, curlIn: 0.42, depth: 0.7,
    lineSteps: { medium: 10, small: 5 }, curlSteps: { medium: 22, small: 10 }, around: { medium: 8, small: 5 },
  } as RibbonSet,
  takes: [0.25, 0.7, 1.5], cover: 0.8,
} as const;
/**
 * The small thermometer of I31 and I32 (`iconThermoMesh`), in shares of the span about its own place: its foot, its height, the bulb's and the tube's radius, the glass wall the liquid is drawn in by.
 * `hot` and `cold`: the liquid's level in the tube and what it takes of the light across the bulb (red standing high, blue standing low: MOTION 4.x, I31 and I32). The liquid is drawn first, the clear glass over it.
 * Its top trembles (`THERMO_TREMBLE`, Dec 12, 2026). NOT YET on the icons: `mercury.set`, the level's move (the sculptures have it: `MERCURY`).
 */
// THE CUT'S SIZES (Dec 12, 2026, 11:55 AM MT; the lead's fault row of Dec 11, 7:03 PM: TODAY's Hot at two thirds of the cut's size). MEASURED on the approved cuts' alpha (Hot's span 435 px, Cold's 432):
// Hot's glass 357 px tall (0.82) from 0.437 under the middle, its bulb 84 px across (radius 0.097), its tube 54 px (0.062); Cold's 349 px (0.80) from 0.40 under, bulb 0.106, tube 0.07; in both a pale
// inner tube of radius 0.032 with the liquid's column in it. Ours stood at 0.72 tall, bulb 0.07, tube 0.04 (times `SMALL_WEIGHT.thick` at the small scale: 0.10 and 0.058, near the cut's already).
// Now one glass of the cut's size at both scales (the small weight is not laid on it), and the wall by scale: at the medium the liquid keeps the bulb it had (0.056) inside the thicker glass, at the
// small it stays stout enough for 48 px (tube 0.042, was 0.044).
export const THERMO = {
  foot: -0.42, tall: 0.81, bulb: 0.093, tube: 0.062, wall: { medium: 0.037, small: 0.02 },
  steps: { medium: 14, small: 6 }, rings: { medium: 8, small: 4 },
  // SEEN on the lab's Hot at a cover of 1 and takes of [0.15, 2.2, 2.4] (7:07 PM MT): the column stood, but pink, washed by its own pale body. The body covers less, the liquid takes more.
  hot: { level: 0.72, takes: [0.1, 3.6, 3.9], keeps: [1, 0.04, 0.03] }, cold: { level: 0.4, takes: [3.6, 1.5, 0.1], keeps: [0.04, 0.35, 1] },
  // The lead's term of 6:10 PM MT (D543), the liquid seen: the clear glass reads the scene behind the icons, not the icon's own liquid, so drawn whole it painted the liquid out (SEEN on Desktop's Cold and
  // the lab's Hot: a clear tube, no red, no blue). Less than whole (`glass`, the piece's opacity, as I09's clear cloud and the kinds' thermometer) the liquid drawn before it shows through.
  glass: 0.3,
  // THE LIQUID'S BODY (Dec 12, 2026, 2:15 PM MT; the approved cuts Free hot and Free cold: a column and a bulb of full red, of full blue). MEASURED by eye on Now Desktop under kind=hot and kind=cold:
  // the liquid stood clear, the scene seen through it, its colour at its rim alone, at `cover` 0.45 and at 0.1 and with takes of [0.05, 6, 6.5] the same. The sculptures' liquid is a white body
  // that fills it with the colour taken of its light (`THERMOMETER.liquid`); so here: `stepShare` of the column's radius between the masses up the column, `most` masses.
  // FOUND after it (2:20 to 2:45 PM MT, the same still, crop of the thermometer): with the masses the column is filled; at a `bright` of 12 (the sculptures') the body reads salmon (254, 166, 143)
  // whatever the takes; `takes` and the sheen change nothing seen on the body; the body's own kept share of the light (`keeps`, the glass's `milk.tint`) does: red when hot, blue when cold, at a
  // `bright` of 2.5. The clear glass over it at 0.45 greyed the colour: now 0.3. The levels by the cuts (hot near 0.70 of the column, cold near 0.45; were 0.85 and 0.25).
  // STILL WRONG: the red is duller than the cut's (near (255, 76, 62) there), and a pale stripe runs down the column.
  liquid: { rim: 2, depthAcross: 6, bright: 2.5, cover: 0.97, sun: 0.35, fill: [0.3, 1.6, 0.1] as readonly [number, number, number], stepShare: 2, most: 16 },
} as const;
/** I31 Hot: the sun (its width as a share of the span) left of the thermometer. Its rays turn as every sun's of the icons do (the drawer, `raysTurn`). NOT YET: the core's rise and fall on the row (the lead's ruling: no sun of the week row breathes). */
// MEASURED on the approved cut (Dec 12, 2026, 11:55 AM MT; span 435 px from the left ray's tip to the bulb's right edge): the ball 227 px (0.52), the sun with its rays 380 px tall (0.874), its middle 0.086
// left of the span's; the thermometer's middle 0.407 right. Ours stood at 0.74 (ball 0.44). Now the cut's (`PLACES.I31`).
export const HOT = { sunShare: 0.86 } as const;
/**
 * I32 Cold: one large flake (I20's make, its height as a share of the span) left of the thermometer. It turns (GUEST_MOVES.crystal, Dec 12, 2026).
 * `point` (Dec 12, 2026; kit/spec/MOTION.md, the icons' table, I32: "A point of light runs out along one arm at a time"): one round light inside the flake's glass, running from `from` to `to` of an arm's
 * length, hub to tip, one arm after the next (`perLoop` runs a loop, each arm once; under reduced motion `reducedPerLoop`, every other arm, so each loop is the same); it swells in near the hub and out
 * at the tip, so a run's end is no cut. Its colour is the body's sun of light(), no number of its own (as the ribbons' running light). `radius`: a share of the span; `amount`: the ribbons' to begin with.
 * At the medium scale only: the small icon keeps one clear motion, the turn (4.1). It is given in the flake's own space, so it turns with the crystal. No mesh, no draw and no dress is made by it.
 */
export const COLD = { flakeShare: 0.74, cover: 0.5, point: { perLoop: 6, reducedPerLoop: 3, from: 0.12, to: 0.92, radius: 0.04, amount: 0.7 } } as const;
/**
 * I33 Tornado: the dark cloud over a funnel of glass: a cone turned about the vertical with its mouth (`mouth`, its radius) up at `top` inside the cloud's foot, `tall` to its point (`tip`: the point's radius
 * as a share of the mouth's), its wall cut in `rings` times `per` rows with a ridge winding round it (`step` the ridge's swell); `taper` the power its radius grows by from the point; `cap` the dome that closes its mouth.
 * The point is drawn `bend` of the span to the left by a lean of the whole funnel about its mouth, and it turns about its own line (GUEST_MOVES.funnel, Dec 12, 2026). NOT YET: the vapour turning with it.
 */
export const TORNADO = {
  // The lead's term of 6:10 PM MT (D543), the funnel coiled. The first form was a stout cone of stacked level rings. READ on the approved cut: a slim cone flaring to its mouth, one ridge of glass winding
  // round it (three to four turns seen), its point leaning to the left. Now: the cone's own line (`taper` over 1: the flare), a ridge `step` of the radius high winding `turns` times round from point to
  // mouth (`sharp`: how narrow the ridge is across its pitch), the point drawn `bend` of the span to the left (first by the square of the way down, in the mesh; since Dec 12, 2026 by a lean of the upright mesh about its mouth, so it can turn).
  cloudShare: 0.84, top: 0.02, tall: 0.5, mouth: 0.19, tip: 0.05, taper: 1.35, step: 0.3, cap: 0.3,
  turns: { medium: 3.5, small: 2 }, sharp: 3, bend: 0.07,
  rings: { medium: 10, small: 4 }, per: { medium: 3, small: 2 }, steps: { medium: 16, small: 8 }, cover: 0.6, bright: 0.7,
} as const;
/**
 * I26 Windy and cloudy: the white cloud with two ribbons sweeping down to the right from under it, the upper one curling up at its end and the lower one down (`WIND`'s shape of row). NOT YET: the light that
 * runs along the ribbons.
 */
export const WINDY_CLOUD = {
  cloudShare: 0.8,
  ribbons: {
    ribbons: [
      { from: [-0.22, 0.03], to: [0.36, -0.1], curl: 0.055, sag: -0.06 },
      { from: [-0.16, -0.03], to: [0.22, -0.2], curl: -0.05, sag: -0.05 },
    ],
    thickShare: 0.066, tailShare: 0.3, swellBy: 0.5, endShare: 0.55, turns: 0.85, curlIn: 0.45, depth: 0.7,
    lineSteps: { medium: 8, small: 3 }, curlSteps: { medium: 14, small: 5 }, around: { medium: 6, small: 3 },
  } as RibbonSet,
  cover: 0.45,
} as const;
/**
 * I34 Hurricane and I35 Tropical storm (MOTION: `spiral`): an eye, a ring of glass facing the eye (`eye` its radius to the tube's middle, `tube` the tube's), with two arms a half turn apart. An arm: a tube
 * along a spiral from `from` to `to` of the span out, beginning at `startDeg` and winding `sweepDeg` (under 0: clockwise), its half thickness `thick` at `peak` of its length, `root` of that where it leaves
 * the eye, drawn to a point (`tip`) at its end; `depth` its share toward the eye. One mesh, one draw, with the pale body of vapour the cut shows inside. It turns (GUEST_MOVES.spiral, Dec 12, 2026).
 */
export const SPIRAL = {
  I34: { eye: 0.1, tube: 0.045, from: 0.09, to: 0.4, startDeg: 300, sweepDeg: -185, thick: 0.095, peak: 0.42 },
  I35: { eye: 0.105, tube: 0.04, from: 0.12, to: 0.36, startDeg: 110, sweepDeg: -85, thick: 0.075, peak: 0.36 },
  // `cover`: 1.2 of the bolt's stood out white and bloomed on the warm pages (MEASURED by eye on a lab cell, Dec 11, 2026, 6:06 PM MT); 0.85.
  root: 0.5, tip: 0.06, depth: 0.5, cover: 0.85,
  steps: { medium: 18, small: 8 }, around: { medium: 8, small: 4 }, eyeSteps: { medium: 24, small: 10 }, eyeAround: { medium: 8, small: 4 },
} as const;
/**
 * I36 Northern lights (MOTION: `curtain`): a curtain of glass in folds: each fold an upright tube, [its middle across, its half width, which tint] in shares of the span, from `foot` to `top`, swaying `wave`
 * of the span to each side once along its height (each fold a `phase` of a turn on from the one before); `depth` its share toward the eye. Two tints (`takes`, as the bow's bands: what the glass takes of the
 * light across a fold), violet at the sides and green between, each a draw; a pale body lit by light() inside (`cover`, times the bolt's), so it reads on the night sky. NOT YET: the folds' sway, the colour sliding upward.
 */
export const CURTAIN = {
  // First cell (6:06 PM MT): five folds 0.125 apart stood as five rods side by side, grey more than green. Now 0.105 apart so they run into one sheet, the glass takes more, the pale body covers less.
  folds: [[-0.21, 0.07, 0], [-0.105, 0.08, 1], [0, 0.075, 1], [0.105, 0.08, 1], [0.21, 0.07, 0]],
  foot: -0.25, top: 0.25, wave: 0.018, phase: 0.2, depth: 0.5, cover: 1,
  takes: [[1.1, 2.4, 0.1], [2.6, 0.1, 1.7]],
  steps: { medium: 10, small: 4 }, around: { medium: 8, small: 4 },
  // THE FOLD OF LIGHT THAT TRAVELS ALONG THE CURTAIN (Dec 12, 2026; kit/spec/MOTION.md, the icon parts' table, `curtain`: "Folds of light travel along the rigid glass curtain, one fold pass per loop",
  // small "A band of light slides along the curtain", reduced motion "Kept"; the icons' table, I36, leading motion "Light slides along the curtain"). Until now the curtain stood dead on the row and on
  // Today. `pass`: one upright band of light inside the folds (as the strands' climb: the glass's `inner` with a colour of its own, each tint's own), `half` its
  // half height and `radius` its reach in shares of the span, travelling from `past` of the span left of the first fold to as far right of the last, `perLoop` times a loop; it swells in at one end and
  // out at the other, so a pass's end is no cut. `amount`: fit at deep night; the hour's share of it is the moon's (to `most` times), as the strands'. No mesh, no draw and no dress is made by it.
  // TRIED FIRST with one pale white (0.85, 1, 0.9) at `amount` 0.5 and `radius` 0.09 (three stills, 12:38 PM MT): the folds it stood in went flat white, green and violet lost. Now a colour for each
  // tint (`rgb`, in `takes`' order: violet, green), less of it, a narrower band.
  pass: { perLoop: 1, rgb: [[0.6, 0.4, 1], [0.3, 1, 0.5]] as readonly (readonly [number, number, number])[], amount: 0.16, radius: 0.07, half: 0.17, past: 0.04, most: 64 },
} as const;
/**
 * I16's bow: bands of glass side by side on arcs about one middle (`at`, shares of the span about the icon's middle), the outermost at `radiusShare`, each `bandShare` thick and `stepShare` of that inside the
 * one before, from `fromDeg` round to `toDeg`. Each band is the family's clear small solid with a tint of its own: what it takes of the light across its own thickness (`takes`), so its colour is light()'s
 * through coloured glass and no light of its own. Three bands in the first form (the picture has seven colours).
 */
export const BOW = { at: [0, -0.16], radiusShare: 0.518, bandShare: 0.036, stepShare: 0.92, fromDeg: 68, toDeg: -4, depth: 0.6, steps: { medium: 18, small: 9 }, around: { medium: 6, small: 4 },
  // As clear tinted glass alone the bands were near black over the dusk sea (MEASURED by eye, Dec 11, 2026, 4:33 PM MT): each has a pale body lit by light() (the bolt's, `cover` its share of the bolt's cover), seen through its tint.
  takes: [[0.1, 1.6, 2.0], [1.5, 0.12, 1.4], [1.7, 0.8, 0.1]], cover: 1,
  // THE GLEAM (Dec 12, 2026; kit/spec/MOTION.md, the icon parts' table, `bow`: "A gleam runs along the rainbow arc from the water up and over, once per loop", small "Not shown. The bow is steady",
  // reduced motion "Kept"). Until now the bow of the week row's and Today's I16 stood dead. One band of light inside each band of the bow, lying along the arc, from the bow's foot at the water
  // (`toDeg`) up and over to its other end (`fromDeg`), `perLoop` times a loop; it swells in at the foot and out at the end, so a pass's end is no cut. Its colour is the body's sun of light(), no
  // number of its own (as the ribbons' running light). `radius` and `half` (half the band's length): shares of the span. The medium scale's alone. No mesh, no draw and no dress is made by it.
  gleam: { perLoop: 1, amount: 0.3, radius: 0.04, half: 0.07 } } as const;

/**
 * GROUP 2 OF THE 28, THE THREE OF THREE BODIES (the same ruling): I14 (Showers: the sun behind I12's cloud and its three drops), I15 (Showers at night: I06's crescent behind them) and I18 (Thunderstorm
 * with sun: the sun behind I17's dark cloud and bolt). A row: [the body behind's share of the span (the sun's as `PAIRS` has it, the moon's as I09's `moonShare`), the cloud's width as a share of the span,
 * and, where the three bodies would pass the table's 6,000 triangles (I14: the sun 2,208, three drops 1,080 and the cloud 3,380 are 6,668), how fine the cloud is cut at medium size in place of
 * `CLOUD.detail`'s 12 (10: 2,420 triangles, so 5,708)].
 * THREE BODIES IN THREE DRAWS, one more than the table's two (the lead's ruling of Dec 7, 2026, 4:18 PM MT: the first making, the body behind and what hangs under the cloud as one mesh under the body
 * behind's dress, met four programs no other icon has): the body behind is drawn first as a pair's is (`PAIRS`), then I12's cloud and drops or I17's dark cloud and bolt as they stand on their own
 * plates, each in the dress it has there. No dress of the three's own, so no program of their own.
 * FIRST MAKING, by measure on the three approved platform pictures at their full 2,816 px (+-10 px), the span taken as the icon's own width (cloud's left edge to the body behind's right edge):
 *   I14: span 850; the cloud 814 wide, its middle 0.02 left of the icon's; the sun's ray tips 220 from its middle (0.52 of the span across them), the ball 100; the sun's middle 0.246 right of the
 *   icon's and 0.16 over the cloud's. I15: span 841; the cloud 790 wide, 0.018 left; the crescent's outer circle (through its two horn tips and its left side) 175 in radius (I09's meaning: 0.495),
 *   its middle 0.292 right and 0.149 over the cloud's. I18: span 934; the cloud 800 wide, 0.072 left; the sun's ray tips 246 from its middle (0.53), the ball 126; its middle 0.243 right and 0.086
 *   over the cloud's; the bolt's middle under the cloud's.
 * The clouds stand so their feet are where I12's and I17's are, and the bolt is I17's own in height and place, so the row's feet line up (the lead's note of Dec 6, 2026, 12:08 PM MT on I19).
 * The showers' bursts (MOTION 4.5: between bursts one lane rains): a first form since Dec 11, 2026 (`BURSTS`, below). The bolt's light: `BOLT.pulse`. NOT BUILT: a strike's lift, and the screen's one seeded timetable.
 * THE SUNS' SHARES TIMES 0.9 (Dec 8, 2026, 7:55 PM MT; see `PAIRS`): I14 0.52 to 0.468, I18 0.53 to 0.477, so their balls are the measured ones again under `SUN.ballShare` 0.30. I15's is a crescent: as it was.
 */
export const TRIOS: Readonly<Record<string, readonly [number, number, number?]>> = { I14: [0.468, 0.96, 10], I15: [0.495, 0.94], I18: [0.477, 0.86] };

/**
 * I07, Stars ("Clear night, moon down"): five stars of clear glass over the plate, each of eight points (four long, four short between them), with a ridge down each point.
 * MEASURED on references/approved/icons/platform I07 at its full 2816 px (the plate 1280 px wide, so the icon's span, 0.68 of it, is 870 px): the stars' middles stand at
 * (127, 248), (-118, 103), (290, -67), (-301, -142) and (27, -232) px right and up of the group's middle; a star's points reach 182 px up, 193 px down, 154 px to each side and
 * 116 px on the diagonals (the top star's four: 112 to 120); a long point is about 60 px wide at its root and a short one 35 px (`wide`, `wideDiagonal`: the halves). All in
 * shares of the span. The points are round and blunt at the tip, not cut flat (seen at twice the picture's size). `deep`: a point's half depth as a share of its half width
 * (by eye: wider than deep). `rings`: the rings of points between the middle and the outline, by size.
 * `back`: how far behind the group's plane each star stands, shares of the span (by eye: none is in front of another in the picture; a little depth so they part as the eye moves).
 * `point`: the point of light in each star's middle (the lead's ruling, Dec 6, 2026, 6:51 AM MT: the picture wins; a light of its own inside the glass, as the sun's fire is,
 * white with a faint blue cast, its core about a tenth of the star's short width, with a soft bloom; nothing but the point itself goes to white). The glass's `inner` light,
 * one a star: `rgb` its colour, linear, before exposure, at the moon's fitted sun height (index.ts, moonShare, holds light times exposure there); `radius`: the bell's soft
 * radius, a share of the span; `amount`: how many times `rgb` at the middle (over 1 the middle stands at white and the bell's skirt is the bloom).
 */
export const STARS = {
  codes: ['I07'] as readonly string[],
  point: { rgb: [0.3, 0.32, 0.36] as readonly [number, number, number], radius: 0.011, amount: 6, most: 64 },
  at: [[0.146, 0.285, -0.06], [-0.135, 0.118, 0.02], [0.334, -0.076, -0.02], [-0.346, -0.163, 0.05], [0.031, -0.266, 0.08]] as readonly (readonly [number, number, number])[],
  up: 0.209, down: 0.222, side: 0.177, diagonal: 0.133, wide: 0.05, wideDiagonal: 0.03, deep: 0.7,
  /** A point's rings from its root to its tip: how far along the point each stands and its share of the root's width (the last one keeps the tip blunt), and the corners round each ring, by size. */
  rings: { medium: [[0, 1], [0.5, 0.5], [0.94, 0.12]], small: [[0, 1], [0.9, 0.16]] } as Record<'medium' | 'small', readonly (readonly [number, number])[]>,
  around: { medium: 8, small: 5 } as Record<'medium' | 'small', number>,
  /** The stars' glass, by eye in nine rounds of stills at night and at dusk beside the approved I07 (Dec 6, 2026, 7:35 to 8:03 AM MT). `wide`, `wideDiagonal` stand at 1.5 times
   * the picture's measure (0.034, 0.02): at the row's size (a star 55 px across, a point 4 px at its root) the measured points were hairlines of dashes with no body between
   * them; at 0.075 they read as bodies but stubby beside the picture's; 0.05 is the least at which a point still has two faces. A STEP AWAY FROM THE PICTURE'S MEASURE, told
   * to the lead. `blur` 0.15: clear, the water seen through it (at 0.7 the bodies stood as dark grey shapes at dusk). `rim` 100, `rimThin` 3: the outline's bright line.
   * `edgeCoverPx` 0.25 (the small bodies' 1.5 ate the thin points; at 0 a white haze stood round the group at dusk). `sheen`: the sky's mirror image on the faces (dress.ts). */
  blur: 0.15, rim: 100, rimThin: 3, edgeCoverPx: 0.25, sheen: 10,
} as const;

/**
 * I06, Clear Night: the crescent moon, the family's own make. One round body of glass swept from horn to horn the long way about the outer circle's middle.
 * MEASURED on references/approved/icons/platform I06 at its full 2816 px (the plate 1280 px wide, the span 870 px): the outer outline is a circle about 366 px in radius
 * (0.42 of the span); its hollow looks up and to the right, 34 degrees over the level; the horns stand 54 degrees to each side of that; at its thickest (opposite the hollow)
 * the crescent is about 0.6 of the outer radius across. So the hollow is a circle of `inner.radius` outer radii whose middle stands `inner.off` outer radii toward the hollow
 * (the two figures that give those horns and that thickness). `depthShare`: half the body's depth at its thickest, in outer radii (by eye: a lens, flatter than it is wide).
 * `stations`, `around`: the rings from horn to horn and the corners round each, by size. `at`: its middle from the icon's middle, shares of the span (the picture's crescent
 * all but stands on the plate's far rim). The look (the clear rim's line, the moon's own light: a moon is a light, D91) is `NIGHT_MOON`'s (crescent.ts), as the stand-in had it.
 */
export const MOON = {
  codes: ['I06'] as readonly string[],
  radiusShare: 0.42, openDeg: 34, inner: { radius: 0.823, off: 0.434 }, depthShare: 0.24,
  stations: { medium: 72, small: 20 } as Record<'medium' | 'small', number>, around: { medium: 24, small: 8 } as Record<'medium' | 'small', number>,
  /** I06's own light where it differs from the stand-in's (`NIGHT_MOON.light`, crescent.ts, which I37 to I39 keep): by eye in six rounds of stills at night and at dusk beside the
   * approved I06 (Dec 6, 2026, 7:35 to 7:56 AM MT). `rgb`: a warmer pearl (the picture's has a rosy cast). `radius`, `amount`: at 0.5 and 1 the eight straight bands stood as a
   * mottle on the curve; a brighter middle at the same radius is an even milk that falls toward the rim (at 0.7 it was flat to the outline with no rim; at 0.6 and 2.5 a halo
   * stood outside the body at night). `horn`: the last band's share of the middle's amount (the light falls toward the horns, which the picture has clear). `most`: how many times its fitted light it may be given toward dusk (4 left it grey at dusk; the picture's is as white at dusk). */
  light: { rgb: [0.34, 0.31, 0.28] as readonly [number, number, number], radius: 0.5, amount: 1.6, horn: 0.45, most: 64 },
  /** The clear rim's inner line (the glass's `tube`: how far in from the outline, its amount in the lit rim's measure, its width): the picture's crescent is a milk body in a
   * clear rim about a tenth of its width, with a thin bright line where the milk begins. */
  tube: { inShare: 0.18, amount: 4, wideShare: 0.08 },
  /** The outline's bright line, I06's own (the stand-in keeps `NIGHT_MOON.rim` 60): at 60 with the tube at 12 the crescent stood in two loud white hoops at dusk (the lead's note
   * of 7:54 AM MT on the first drawing: "a heavy white outline"); at 10 and 4 the outline is a thin line and the rim a soft band (three stills each at night and at dusk). */
  rim: 10,
  at: [0, -0.05, 0] as readonly [number, number, number], blur: 0.4,
  /** The moon's bands of light (index.ts, moonBody): a band's share of the sweep goes by the crescent's width there to this power (0: even in angle; by eye, so the straight bands do not stand out of the thin horns). */
  bandsByWidth: 0.3,
  /** MOTION 4.4, `gleam` ("a soft band of light crosses the lit part of a moon, once per loop"; under reduced motion kept, half as bright): the moon's own bands rise by `gain` of their amount under a bell `width` of the
   * way from horn to horn wide, which crosses from before the first horn to past the last once a loop (so the loop's last frame meets its first). No light more: the same bands, the same colour. */
  gleam: { gain: 0.8, width: 0.16, reducedShare: 0.5 },
  /** The least a band's soft radius is told from, a share of the crescent's half width at its thickest: in the thin horns a bell as narrow as the horn left dark wedges between two bands. */
  bandLeast: 0.6,
} as const;

/**
 * I09 (Partly Cloudy Night): the clear glass cloud in front, low and left, the pearl crescent behind it, high and right, its hollow toward the upper right (the approved I09:
 * the crescent's horns stand over the cloud's top and out past its right side, the cloud across its lower half). Two draws (METHOD line 244): the cloud's 3,380 triangles and a
 * moon of 48 stations by 14 round (1,344), 4,724 of the table's 6,000; small, 500 and 320. The moon is I06's make (index.ts, moonBody: the family's clear small solid with the
 * moon's own light within, D91) at `moonShare` of the icon's span; the cloud is I03's, with no sun behind it. MOTION 4.5, I09: the cloud drifts past the moon (I03's slide).
 * By eye beside `references/approved/icons/platform` I09, on the night row and on the Showcase's dusk.
 */
export const NIGHT_CLOUD = {
  // MEASURED on the approved I09 (the icon 385 px wide in the 600 px crop): the cloud 360 wide, its middle 12 left of and 55 under the icon's; the moon's outer circle 218 across (through its two horn tips and its left side), its middle 90 right of and 49 over the icon's.
  // The cloud is drawn a little smaller than that (0.9 for 0.935) so the moon's right horn stays inside the span.
  moonShare: 0.65, cloudShare: 0.9,
  /** The cloud as the approved I09 has it, clear glass with a thick rim that lets the moon behind it show (the lead's ruling of Dec 6, 2026, 10:14 AM MT: "I09's cloud carries NO fill that hides: the
   * moon is drawn first and the cloud's dress lets it through"). The cloud's glass reads the scene behind the icons, not the icon's own moon, so the moon shows by the cloud being less than whole:
   * `opacity` is told to the glass with the cloud's forming (`GlassDress.arrival`'s third number; under 1 the world's dress blends the body over what is drawn before it). SEEN at 3x on Desktop's dusk
   * and at night, at 0.5, 0.7 and 0.85 (LAB stills, 11:10 AM MT): at 0.85 the moon under the cloud is a dark grey shape, at 0.7 a dimmed one, at 0.5 it stands nearly as bright as beside the cloud, as
   * the picture has it, and the cloud's two lines still read: 0.5. `coverShare`: the share of I03's white body kept (0.3: a grey fog in the outline; 0.08: a breath). `tube`: the rim, in times of
   * I03's (`CLOUD.tube`): twice as wide (the picture's rim is about a twentieth of the cloud's width), its inner line `amountTimes` as bright, and no pale band between the lines (`bandShare` 0: with
   * I03's 0.45 the wide rim was a flat pale blue band, a stencil, not glass). `sheen`: the sky's mirror image on its face, times Fresnel's own (at 3 and 6 the rim was flat pale blue).
   * STILL NOT THE PICTURE'S, by eye: ours reads as two bright outlines with clear glass between, the picture's as a thick rolled rim with the sky's image in it and fine specks; the inner line's foot is
   * wavy (it follows the masses), the picture's follows the outline. */
  // The lead's note of 11:17 AM MT ("at the row's size the cloud must be SEEN BEFORE THE MOON... a thick rolled rim (a broad bright band with a darker inner edge, not two thin lines)... The inner line follows
  // the outline, not the masses. The round hole at the right lobe on iPhone goes"). Three rounds of LAB stills (11:18 to 11:26 AM MT), judged at the row's size on Desktop and iPad first, then at 3x:
  // the rim carries a pale band again (`bandShare` 0 to 0.3: at 0.15 a grey band, at 0.3 it is the first thing the eye finds of the cloud at the row's size), is a little wider (`widthTimes` 2 to 2.4), its inner
  // line less bright (`amountTimes` 5 to 4), and the masses are joined more roundly inside (`joinTimes`, times `CLOUD.tube.joinShare`: at 1 the foot's inner line waves with the masses; at 1.5 it is nearly the
  // outline's; at 2 the foot's rim is gone; at 3 and over the whole inner line is gone: the round join grows the hollow past the outline). `smallWidthTimes`: the small's rim (2 put a ring round the right
  // lobe on iPhone: the lobe drawn in to nothing; 1.5).
  // STILL NOT THE PICTURE'S, by eye: the band is flat and pale blue (a stencil's band), not the sky's image rolled in a rim, with no darker inner edge; no fine specks; at the row's size the moon is still
  // the brighter of the two; at night the cloud is a faint blue band.
  // The lead's 1:13 PM MT, (3) ("one more round on I09's rim"): the rim's band broader and softer (`bandShare` 0.3 to 0.5, `widthTimes` 2.4 to 3, `amountTimes` 4 to 2), the moon's light within lower beside it
  // (`glass.lightShare` 0.6 to 0.35). SEEN at the row's size and at 3x, four trials: a small step toward one broad band. STILL NOT THE PICTURE'S: a flat pale band round an empty dark inside, no darker inner
  // edge, no specks, and the moon is still seen first. A white body in the cloud read as fog (frosted) in two trials and is not taken.
  clear: { coverShare: 0.08, opacity: 0.5, tube: { amountTimes: 2, widthTimes: 3, smallWidthTimes: 1.5, bandShare: 0.5, joinTimes: 1.5 }, sheen: 1.5 },
  /** I09's clear cloud keeps the wall it was fitted with: the day cloud's rim, glint and tube as they stood before the ruling of Dec 8, 2026, 2:58 PM MT, held whole here (`clear.tube` is times these).
   * NOT DRAWN with the day cloud's new wall: a lab cell beside its picture first. */
  wall: { rim: 90, rimThin: 10, glint: { gain: 120, tight: 60 }, tube: { inShare: 0.3, amount: 0.6, smallAmount: 0.9, wideShare: 0.02, bandShare: 0.45, widthShare: 0.032, smallWidthShare: 0.04, footShare: 0.6, sideLean: 0.3, joinShare: 0.045 } },
  /** The moon as glass by the dress the family has (the same ruling, 2: "the dome mirrored on it, a thin bright rim, the body pale and clear, not white"): `lightShare` of I06's own light within
   * (at 1 a flat white cut-out at dusk and a halo outside the body at night; at 0.25 a grey stone); `blur`: how little of the picture behind it the body keeps (I06's is 0.4); `rim`: the outline's
   * bright line (I06's is 10); `sheen`: the dome's mirror image on its face, times Fresnel's own; `tubeAmount`: the clear rim's inner line (I06's is 4). By eye in four rounds of LAB stills at dusk and
   * at night beside the approved I09 (10:56 to 11:10 AM MT). NOT BUILT: the warm light low in the moon where its lower horn meets the cloud (the ruling leaves it open). */
  glass: { lightShare: 0.35, blur: 0.2, rim: 60, sheen: 6, tubeAmount: 8 },
  moon: { medium: { stations: 48, around: 14 }, small: { stations: 20, around: 8 } } as Record<'medium' | 'small', { stations: number; around: number }>,
} as const;

/** The table of METHOD part 11. */
export const BUDGET = {
  medium: { triangles: 6000, draws: 2, onScreen: 14 },
  small: { triangles: 1200, draws: 1, onScreen: { desktop: 16, ipad: 16, iphone: 12 } },
  /** An object drawn this wide or less is small (law M9). CSS px. */
  smallPx: 48,
  /** No feature finer than this at the drawn size (law M9). CSS px. */
  finestPx: 1.5,
} as const;

/** How finely a plate is turned: the steps round it, over its foot's rounding and over its rolled rim (PLATE's own three numbers where none is given). */
export interface PlateTurn { readonly steps: number; readonly arcSteps: number; readonly rimSteps: number; /** The most the rolled rim's radius may be, as a share of the plate's thickness; none: half the rim's width whatever the thickness (the Week's plates). */ readonly rimMostThickShare?: number }
/** The week row at one layout and level: the plate's turning (none: PLATE's own, the whole plate), and the glass's passes the plates and the icons are drawn in. */
export interface RowCost { readonly plate?: PlateTurn; readonly platePasses: readonly string[]; readonly iconPasses: readonly string[] }
// The week row's cost on a live page, by the layout and the level (the lead's order of Dec 7, 2026, 12:20 AM MT, fault 163: the row's share is 21% of the cell's
// triangles and 20% of its calls: iPhone 31,500 and 18 at `low`, 73,500 and 28 at `high`; iPad 52,500 and 24, 126,000 and 36).
// MEASURED before it at the draw calls themselves (`clear_night`): the plates 96,768 triangles in 21 calls at every level; the icons 13,656 in 33 on iPhone, 80,736 in 33 on iPad.
// FOUND by trial, each lever alone, by the frame's bytes in capture at frame 600 on iPhone and iPad:
//   `glass-back` gives the row nothing: with it and without it the frame is the same bytes, for the plates and for the icons. So no row of the table names it.
//   The plates' `mirror` is seen: without it a pale streak lies on a plate's top and a pale column under it. Every row keeps it.
//   The icons' `mirror` is seen a little: without it a faint warm glow lies in the sea under a sun's plate. It goes where the calls do not hold with it.
//   One call for the seven plates is not to be had here: the plate's slab reads its own middle and lean from the model's matrix in the glass's own text.
// A capture draws the row whole and so does Desktop (`rowCost` gives null): no judged still changes.
const TWO = ['mirror', 'glass'] as const, ONE = ['glass'] as const;
const TURN_FINE: PlateTurn = { steps: 48, arcSteps: 4, rimSteps: 10 }, TURN_MID: PlateTurn = { steps: 40, arcSteps: 3, rimSteps: 8 }, TURN_LEAN: PlateTurn = { steps: 32, arcSteps: 3, rimSteps: 8 };
export const ROW_COST: Readonly<Record<string, Readonly<Record<string, RowCost>>>> = {
  iphone: {
    low: { plate: TURN_LEAN, platePasses: TWO, iconPasses: ONE },
    medium: { plate: TURN_FINE, platePasses: TWO, iconPasses: ONE },
    high: { platePasses: TWO, iconPasses: ONE },
  },
  ipad: {
    low: { plate: TURN_MID, platePasses: TWO, iconPasses: ONE },
    medium: { plate: TURN_FINE, platePasses: TWO, iconPasses: ONE },
    high: { platePasses: TWO, iconPasses: TWO },
  },
};

// The plate. MEASURED by eye on references/approved/icons/platform I01 at its full 2816 px: the plate is 1277 px wide;
// its rolled rim is about 64 px wide (0.05 of the width) and stands about 15 px (0.012) over the dished top; one fine
// ring lies about 96 px (0.075) inside the outer edge; about 103 px of its side (0.08) stand over the water. The
// stage gives a thickness of 0.15 of the width (its `PLATE_THICK_SHARE`, src/scenes/now/settings.ts, since the stage's 035b4567; 0.12 before) and a
// draught of 0.33 of that, so a third of it rides under the surface.
// The lead's order of Dec 5, 2026, 10:52 PM MT, item 4 ("the plate ... one rim highlight, not two tan lines"):
// line.footTilt -0.12 to -9, which turns the foot's line off and leaves the one line at the top's rim.
// The lead's order of Dec 5, 2026, 11:24 PM MT, item 1 (a thick clear disc: the dark band under the top's edge, a bright foot, the top no lid):
// edgeLight 0.5 to 0.05 with edgeFootShare 0.3 to 14, so the wall shows next to none of the top's light under the rim and 0.7 of it at the
// foot; the rim's line up (rim 1.5 to 2.2); the top scatters less (topFill [5.6, 1.1, 0] to [1.8, 0.4, 0]) so more of the sea shows through it.
export const PLATE = {
  /** The plate's own glass highlight (the lead's order of Dec 5, 2026, 10:52 PM MT, item 1), as SMALL_GLASS.glint has it. */
  glint: { gain: 100, tight: 600 },
  /** The share of the sky's mirror image the top and the rim keep of Fresnel's own (the glass's `sheen`; 1: the plain figure). The lead's order eight, item 1 (a mauve top; the picture's is clear glass one sees the water through): at the row's low angle Fresnel alone lays the dusk horizon's pink on the whole top. */
  sheen: 1.0,
  /** The share of the thickness under the resting water. The stage stands the plate's foot on the water; the drawer lowers it by this. */
  draughtShare: 0.33,
  /** Shares of the plate's width: the rolled rim's width, how far the dished top lies under the rim's crown, where the fine ring lies inside the outer edge, and the ring's width and height. */
  // The lead's order of Dec 6, 2026, 4:11 AM MT, item 1 (the dashed dark line round the inside of the rim: find its cause, mend it, no dress over it). Its cause is the small bodies' own
  // cover at their outline (`edgeCoverPx`, D127 item 4): the glass fades every face that stands edge-on to the eye into the picture BEHIND the glass. On a ball that is the outline. On the
  // plate the rim's crown is edge-on in front of the plate's own sunk top too (and the lip's inner wall at the back): there the picture behind the glass is the dark sea, not the top,
  // and the line is thinner than a pixel, so it stood as dark dashes inside the plate. FOUND by trial on Desktop at 8x: the fine ring left out, the crease rounded, the mesh's steps
  // raised (64 to 96 round, 8 to 32 over the rim): the dashes stayed each time; the plate's cover at 0: gone. So the plate takes no cover (`edgeCoverPx` 0): its outline is the
  // target's own. A cover that tells the body's outline from an edge-on face inside it is the glass's to make (asked of the lead).
  // The fine ring that stood on the top (under a pixel high) is left out: the lip's hollow ends where it stood. `ringAtShare` stays as the reach the drops and the icons keep inside.
  // The lead's order of Dec 6, 2026, 4:47 AM MT, C (the dark back lip, by the mesh): the lip rolls further over, to where its inner face stands near upright (`lipTurnDeg` 150 to 170), and the dish
  // is as much deeper as that roll needs to end flat on the floor (`dishDepthShare` 0.03 to 0.036); the icons' stand is unmoved. The far lip's inner face then takes little of the top's light and shows the sea's dark.
  // The lead's notes of Dec 6, 2026, 8:27 and 8:43 AM MT ("ours is a fat round tube with a bright line at each end of it on an upright wall with dashes, where the picture has ONE rolled lip that curves in toward the water"; the rim's
  // crown 2.0 to 2.75 px over the picture's): the lip's bead is finer (`rimWidthShare` 0.085 to 0.055) and the dish as much shallower as that roll needs to end flat on the floor (`dishDepthShare` 0.036 to 0.026). By eye beside the
  // approved Desktop 01's FRI at 3.4x and on the three layouts; the icons' stand is unmoved.
  // The lead's ruling of 9:10 AM MT, 5 ("one rolled lip that curves in toward the water, where ours is a fat round tube standing on the top"). SEEN at 1.7x beside the approved FRI and TODAY, nine lips: what made a tube of it was not
  // the bead's width but how far it stood over the top (the dish 0.026 to 0.036 of the width deep, its inner face upright). The lip is now one wide roll from the wall over its crown (`rimWidthShare` 0.055 to 0.10: the roll's radius is a
  // third of the plate's thickness) that comes down to a shallow top (`dishDepthShare` 0.026 to 0.012, the icons' stand's own depth) and turns in less (`lipTurnDeg` 170 to 125: at 130 the hollow between the roll and the top was 0.0013 of the width, near a crease, and SEEN at 8x as a row of dark dots along the far rim's inner edge; at 125 it is 0.016 and the dots are gone). At 0.135 the roll took half the side and the top
  // face grew small; at 0.16 the wall under it broke into a band.
  rimWidthShare: 0.10, dishDepthShare: 0.012, ringAtShare: 0.11,
  edgeCoverPx: 0,
  /**
   * The lead's ruling of Dec 6, 2026, 3:39 AM MT, item 3 (the wide rolled lip all round the top; the picture's plate has one, ours a thin line): the rim's bead turns over
   * past its crown by `lipTurnDeg` and then hollows into the dish by a round of its own, with no crease (the crease stood as a dashed dark line round the inside of the rim
   * at 3x); the dish is deeper for it (`dishDepthShare` 0.012 to 0.03). The icons' stand is unmoved: they stand `standDepthShare` of the width under the rim's crown, as before.
   */
  lipTurnDeg: 125, standDepthShare: 0.012,
  /** The foot's rounding radius as a share of the thickness. */
  // The lead's order of Dec 6, 2026, 4:47 AM MT, A: at the stage's thickness of 0.15 the foot's rounding of 0.45 and the rim's bead left a flat wall of 0.019 of the width; the foot's rounding is smaller (0.45 to 0.3) so the wall has room for its rounds.
  footRoundShare: 0.3,
  /** The side wall is flat from this share of a rounding's radius past each rounding (so the wall is seen through, not turned over). */
  wallLipShare: 0.25,
  // The lead's line of Dec 6, 2026, 5:27 AM MT ("at most two lines; the rounds may shape the wall but must not each draw a line"): as true rounds (`lens` 1, turn 45) each gathered the sea into fine stripes and drew the glass's two lines of its own, a stack of thin discs.
  // The rounds are shallower (turn 30) and flat to the glass (`lens` 0): seen straight through, no line of their own; the two lines are the rim's and the foot's.
  /** The wall's shallow rounds, one over the other between the foot's rounding and the rim: how many, how far each turns up and down from the level (degrees), and its steps. `count` 0: a flat wall.
   *  `lens`: the radius the glass reads a round's faces by, in the round's own radii: 1 a true round (it gathers the sea behind it into fine stripes), more a weaker lens, 0 flat faces seen straight through as the slab's. */
  // The lead's six points of 8:27 AM MT, (1) "the mid wall line OUT". SEEN: the line was where the two rounds met (drawn in there, the faces turn and take the sky's line); with one round the wall has no meeting and the line is gone.
  // The lead's ruling of 9:35 AM MT, 2 ("The plate is a navy drum, a solid puck; the picture's is clear lit glass whose wall is a pale silver band with a brighter band along its lower edge and a thin dark line under the lip. So THE WALL is
  // the next order") and his line of 10:05 AM MT ("what one thing makes ours a drum (my guess, not verified: the wall takes no sky)"). MEASURED on Desktop, FRI, the wall's middle round the near side (6 x 6 px at 11 columns): the picture's
  // goes from (46, 77, 104) on the side away from the low sun to (127, 111, 119) and (212, 190, 178) toward it; the head's was (30, 46, 80) to (48, 51, 79): ONE colour all round. Why: the wall's round was flat to the glass (`lens` 0), so
  // the glass read it as the slab's own face, which takes the edge's one fill and none of the edge's lines (they stand only on faces the glass reads as round). With a near flat round the glass reads as round (`turnDeg` 30 to 3, `lens`
  // 0 to 0.1: its radius about the wall's own height) the whole wall lies inside the foot's line (`line.footTilt`), so it takes the sky's line and the sun's side as the lip does: cool on the far side, warm toward the sun.
  // SEEN: no stripes of the sea at this turn (the 5:27 AM MT fault was at `lens` 1, turn 45). `footRoundShare` 0.12 (a taller wall) was TRIED and not kept: dark dashes on the wall and a pale patch on the top.
  wallRounds: { count: 1, turnDeg: 3, steps: 2, lens: 0.1 },
  /**
   * The least share of the sky's mirror on the flat top (the small bodies' glass: slabMirror). Fresnel alone gives
   * about a quarter at the row's angle, which leaves the top as dark as the sea; the picture's top is far brighter
   * than its sea (approved Desktop 01: top (81, 96, 123), sea beside it (17, 28, 48)). A starting number set against
   * that picture's top, to be set again when the sky's band and the plate's beads are in.
   */
  // The lead's D157 (tops pale and clear with the sky's light lying on them): refitted with `topDew`, which carries the sky's dome on the top; mean of seven over the sea MEASURED in the report.
  // The lead's D165 (flat pale blue discs; the picture's are clear dark glass with light lying across them): less of the dome's blue (`topDew` 0.3 to 0.12), more of the mirror (`topMirror` 0.5 to 0.85), so the top carries the horizon's light unevenly and the sea's dark shows through.
  // The lead's order of Dec 5, 2026, 9:43 PM MT, (a) (the top toward pale clear glass with the sea showing through, no dashes): the top mirrors less (`topMirror` 0.85 to 0.55) and is filled by more of light()'s
  // horizon (`topFill`, below), and the eight formula beads of D199 are off (`drops.slope` 0: they were the dashes; the picture's top has none). MEASURED going down the 30 px band on Desktop, FRI: see the report. By eye at the pairs' size.
  // The lead's order of Dec 5, 2026, 10:18 PM MT, item 3 (the top as clear glass with the sea through it): the mirror's floor down again (0.55 to 0.12: the glass's own Fresnel does the rest, more of the sea near, more of the sky far) and the fill by more of light()'s horizon (`topFill` [3, 0.6, 0] to [5.6, 1.1, 0]).
  // The two lines no brighter than the picture's wall and foot: `line.share` 0.15 to 0.02, `line.warm` 0.8 to 0.25, the sky's rim line `rim` 5 to 1.5, `edgeLight` 0.8 to 0.5. MEASURED down the same 30 px band: see the report. iPhone's top (grade `light`) is not mended here.
  topMirror: 0.12,
  /** The share of the sky's dome the beaded, wet top scatters to the eye (the small bodies' glass: slabDew). A starting number, with `topMirror`, against the same picture's top. */
  topDew: 0.0,
  /**
   * The share of light()'s nearby lights (a sun's ball standing on the plate, entered by `sunLights`) the wet top scatters to the eye: the light on the
   * face at its own point and normal, cosine fall only, no shadow. The lead's piece 16 item 1: the plate reads the sun's glow from light(), by no number of
   * the glow's own here. A starting number, by eye on the Desktop row (a warm pool under FRI's and SUN's suns).
   */
  topNear: 0.06,
  /** The shares of the zenith's, the horizon's and the sea's light of light() the wet top scatters (the small bodies' glass: slabFill). The lead's D211 (ours a dark saturated blue lid; the picture's top a pale grey lilac sheen lighter than its sea): the dome's blue down (`topDew`), the horizon's light in its place. Starting numbers against the approved Desktop 01's seven tops. */
  // The lead's D233 item 3 (clear wet glass with a thick rim, the top over the sea in L within 20% of the picture's): the top takes less of the horizon's light (`topFill`),
  // the wall is thinner to the eye (`edgeTimes`), the rim's line is wider (`rimThin`) and the wall's foot carries a second line (`edgeLight`, `edgeFootShare`); the tint is lighter (`tintAcross`).
  // The lead's order eight, item 1 (Dec 6, 2026, 2:22 AM MT: "ours a dark navy disc with thin blue white lines and a mauve top; the picture's a clear thick glass disc one sees the water through, with a white silver rim"). The cause was here, MEASURED on Desktop, FRI, a 30 px column down the plate: the wall's blend stood at `edgeLight` 0.04 under the rim and the fill on the zenith's light, next to nothing at dusk (wall 26-41, 32-43, 50-66 against the picture's 52, 80, 109). The fill by more of the zenith (`topFill` [1.1, 0.25, 0] to [5, 0.4, 0]), the wall led out whole (`edgeLight` 0.04 to 0.7, `edgeFootShare` 25 to 0.8, `edgeTimes` 1 to 0.85: wall 46-53, 58-61, 92-100), the sky's own rim line down (`rim` 2.2 to 0.6) for the slab's two lines (`line`), the mirror by `sheen`, the sun's pool smaller (`topNear` 0.15 to 0.06), the rings a little steeper (`ripple.slope` 0.05 to 0.07; at 0.1 iPad's tops carried wavy streaks). By eye at full size on three layouts: lighter and less mauve, still matte; the sparkle, the dark roll and a wall colour of its own are not the glass's to give yet.
  // The lead's order of Dec 6, 2026, 3:02 AM MT, item 1 (the top's level back to the picture's without the mauve): the `sheen` of 0.35 took the mauve off and the level with it. MEASURED down a 6 px column at SAT's middle, the top's rows: the picture Desktop 100-139, 94-131, 108-148, iPhone 73-105, 79-95, 86-118; ours 62-82, 65-80, 99-111 and 46-60, 50-59, 80-86. The zenith's share down and the horizon's up ([5.0, 0.4, 0] to [1.5, 2.4, 0]): both lights are blue at this dusk, so the top stays bluer than the picture's by about 15 in blue over red; the warm part is not in these three lights.
  // The lead's ruling of Dec 6, 2026, 3:39 AM MT, item 2 (keep the top that reads as glass on the three sizes): with the wall's own fill under it the top takes less of the fill ([1.5, 2.4, 0] to [0.9, 1.6, 0]) and the sky's whole mirror image (`sheen` 0.35 to 1.0); SEEN on the three sizes side by side: the sky's streaks stand in the top, where the paler fill laid a flat lid over them.
  // The lead's line of Dec 6, 2026, 5:27 AM MT (the top "darker and clearer than the cut's"): the top scatters less of light() ([0.9, 1.6, 0] to [0.75, 1.35, 0]), so more of the sea's dark shows through it.
  topFill: [0.75, 1.35, 0.0],
  /**
   * The plate reads as a slab by its side (the lead's piece 5, item 3). MEASURED on icons/platform I01 and I12, the
   * same plate in both, down a column just right of its middle: 1280 px wide, its top face 183 px deep and its seen
   * side 119 px high, so the side is 0.093 of the width; ours on the desktop still (the seventh join's sea) is 265
   * device px wide with a side of 32, 0.12 of the width. Ours is not the thinner: its side was as dark as the sea.
   * - `edgeLight`, `edgeFootShare`: the light the slab leads out by its edge, as the share of the sky's dome its side
   *   shows, and the share of that at its foot (the picture's side is (53, 101, 154) high on the wall and (12, 41, 80)
   *   low on it, against a top of about (60, 110, 160)).
   * - `rim`, `rimThin`: the bright lines of the rolled rim, the foot's rounding and the fine ring, times the glass's
   *   own, and the power that thins them to lines (the sun's line stands on the sun's side of the foot by light()).
   * - `ripple`: a soft ring of ripples in the top's mirror about the middle: the most slope, the wavelength and the
   *   reach as shares of the plate's width. Starting numbers, by eye against the same two pictures.
   */
  // The lead's D145 (plates dark slabs with a thin line, nearly gone on iPhone): the rolled rim wider (0.05 to 0.085 of the
  // width), the foot rounder (0.25 to 0.45 of the thickness) and the lines broader (rimThin 7 to 3, rim 8 to 5), so the rim
  // reads thick, bright and round and the wall is a dark band between two bright ones, not one flat band.
  // The lead's D178 (the top uneven as the picture's, one ripple in place of the even rings; the wall back up): one broad
  // wave across the top (`ripple`), the top's mirror and dew moved with it, the wall's light up (`edgeTimes`). By eye and by
  // the plate's row fixed to the plate (not the top's edge). The drops on the top and the far rim's dots are NOT made yet.
  // The lead's D189 (the top as pale wet glass: the face toward 2.91 times the sea, its dark half toward 2.03, the rim's
  // peak toward 108): the dew up (`topDew`), the wall's light and the rim's line up (`edgeTimes`, `rim`). Starting numbers.
  // The lead's D199 (the plate as clear wet glass): the wall moves by `edgeLight` alone (MEASURED: 0.05 to 0.1 took the
  // wall from 1.09 to 1.24 times the sea; `edgeTimes` 2.8 to 6 had moved it 1.06 to 1.17), the dew back up for the face.
  // The lead's D211 (a dark blue lid; the picture's is pale wet glass): with `topFill` the edge shows the horizon's light too, so `edgeTimes` and `rim` came down, and the tint with them (`tintAcross`).
  // The first look (critic B: "at small size the rims are the brightest things in the row"): the rim's line down, 6 to 4. By eye.
  // Dec 6, 2026, 12:55 AM MT, a fault of this builder's own (in tree 31 with `71b4325f`): with `edgeFootShare` 80 the glass's blend at the wall's foot was `edgeLight` times 80 = 3.2, past 1, so it no longer
  // mixed toward the edge's light but ran past it; at night, where that light is darker than what shows through the slab, the wall went under zero and drew black (MEASURED on the night still: the wall's
  // darkest row 0, tree 31 `cabb82f8` 60 to 69). The foot's share is held so the blend is 1 at most: `edgeLight` times `edgeFootShare` <= 1 (tests/family-moon.test.ts holds it).
  // The lead's order of Dec 6, 2026, 3:02 AM MT, item 2 (the wall toward the picture's: a dark roll under the rim, a teal band, two warm places), with the glass's four slab options of tree 33 (`slabEdge.fill`, `slabEdge.band`, `slabLine.sunSide`, `slabSparkle`). MEASURED down a 6 px column at SAT's middle on Desktop: the picture's roll 22-31, 21-27, 23-32 and its wall 63-68, 87-93, 103-119; ours with these numbers 8, 20, 41 and 49-63, 69-87, 102-120. The wall's blend up (`edgeLight` 0.7 to 0.9), its own fill on the zenith's light (`edgeFill`), the band just under the rim's line (`edgeBand`), fine points inside (`sparkle`: a tenth of the amounts the world's builder found far too strong).
  // The lead's order of Dec 6, 2026, 4:47 AM MT, A ("the wall is one flat pale blue band where the picture's wall is dark and clear"). The cause, SEEN on Desktop, FRI, one term off at a time: `edgeLight` (at 0.9 the wall
  // was 0.72 to 0.9 the zenith's light laid over what is seen through it; off, the band is gone; `sparkle`, `sheen` and `tintAcross` off leave it). `edgeLight` 0.9 to 0.3: the wall shows the sea through it.
  // The wall (the lead's ruling of 9:35 AM MT, 2): now the wall is lit by the lines, the edge's fill is its cool ground (`edgeLight` 0.3 to 0.45: MEASURED on FRI's far side, 60 px left of the middle, blue over red 1.30 to 1.42; the picture's 2.26, so the wall is still more mauve than the picture's).
  edgeLight: 0.45, edgeFootShare: 0.8, edgeTimes: 0.85, rim: 0.6, rimThin: 2.0,
  edgeFill: [8.0, 0.6, 0.0] as [number, number, number], edgeBand: { share: 0.85, tilt: 0.15, width: 0.07 },
  /** The points in the slab's body: `cellShare` of the plate's width a cell, `depthShare` of its thickness the depth they are read at; the rest as the glass's `slabSparkle` names them. */
  // The lead's order of Dec 6, 2026, 4:47 AM MT, C (the top's blue lean down, its level unchanged). MEASURED on Desktop, SAT, the top's middle: the fill's shares do not move the lean (zenith for horizon, [0.9, 1.6, 0] to [0.3, 2.4, 0]: blue over red 28 and 28,
  // both lights are blue at this hour) and neither does `tintAcross`; the sun's light on the grain does (amount 0.1, sky 0.04, top times 3.0: 28 to 19, the picture's 14), but the top then read as sanded grey stone: the number toward, the eye away (rule 42). Put back.
  // The lead's line of 5:27 AM MT ("a fine silver grain as points, not as a field"; the top "darker and clearer than the cut's"): fewer cells hold a point (`share` 0.5 to 0.2) and the top's are brighter (`top.times` 0.4 to 3.0), lit by the zenith as before; the top's fill is less (`topFill`, below).
  // The lead's six points of 8:27 AM MT, (2) "the wall's points scattered, silver and sparse (not rows of dashes)". SEEN: the dashes were the points themselves, their cells a 60th of the plate across and one in five lit, so they stood
  // in level rows on the wall. Finer cells and far fewer of them lit (`cellShare` 1/60 to 0.008, `share` 0.2 to 0.04, `size` 0.3 to 0.5 of the finer cell): single points, no rows.
  // The lead's ruling of 9:10 AM MT, 4 ("none of the three trials reads as the picture's specks; all three still read as rows of lit windows... So the wall's sparkle goes to 0 as a named choice. The picture's specks are fine round
  // dots through the whole plate, the top face included, 1 to 2 px at full size: a later piece"): `amount` and `sky` 0, no points in the wall or on the top. The cells' numbers stay as the last trial had them, for that later piece.
  // The lead's orders of Dec 6, 2026, 11:05 and 11:17 AM MT (the water's glints: "six to eight points a plate on the wall's NEAR side, each a few px, at different heights round the wall, each over 1.3 of
  // white in the water's mirror, warm as the sun's side... The water's builder draws their images; you draw only the sources"). The sources are the glass's points in the slab's body again, but not the
  // three trials' fine grain: cells 0.035 of the plate's width (about 12 px on Desktop), one in ten lit, a point 0.18 of its cell (2 px), lit by the sun of light() alone (`amount` 8, `sky` 0, so
  // they are the sun's warm), none dimmer than 0.8 of the brightest (`least`), and none on the top (`top.times` 0). MEASURED in the water's own mirror target on Desktop, frame 600 (a lab read of the
  // target, half the frame's size, never committed), the points over 1.3 of white that the mirror does not hold without them, TODAY to WED: amount 1: 0, 0, 1, 1, 1, 0, 0; amount 4, share 0.05:
  // 5, 2, 5, 7, 3, 4, 1; amount 6, share 0.1, cells 0.03: 17, 12, 15, 14, 14, 16, 15; amount 8, share 0.085: 7, 5, 4, 6, 8, 9, 10; these: 10, 6, 6, 7, 8, 10, 10 (each 1 to 6 texels of the mirror, about
  // 2.0, 0.9, 0.3 of white). By eye at 1.5x: single warm points at different heights on the near wall, not rows; they are round dots where the picture's glints are short upright strokes at the lip.
  // SEEN on gate 18's iPhone still beside the tree's and approved iPhone 01 (Dec 6, 2026, 1:12 PM MT): on the iPhone's plates the same points stood as coarse crumbs and dashes on the wall and along the
  // top's far lip, a dozen a plate, where the picture's small plates are clean. `smallAmount`: the points' amount on a plate whose icon is small (the icon's span 48 CSS px or less, index.ts,
  // `plateSparkleAmount`), none; Desktop and iPad keep theirs. NOT by the plate's own scale: the iPhone's plate is wider than its icon, over 48 CSS px, and so medium (a first mend by the plate's scale,
  // 64341df7, left the iPhone's still the same to the pixel: SEEN by its hash).
  // The lead's order 1 of Dec 6, 2026, 1:59 PM MT ("On Desktop the head's points are round white beads low on the wall and a few under the plate; the picture's plate at full size has... two or three short warm
  // upright strokes at the sun's end and short upright ticks at about six places along the wall"). (a), the sun's side alone (`line.sunSide` 80 at tightness 4000), gave strokes at TWO places only, SEEN, so (b):
  // the glass's `slabSparkle.tall` (`c6fd50fc`), a cell 8 times as tall as wide, the points finer (`size` 0.18 to 0.1), in more cells (`share` 0.1 to 0.16, `cellShare` 0.035 to 0.03) and read nearer the face
  // (`depthShare` 0.3 to 0.15). SEEN at 1.8x beside approved FRI and SAT, seven trials: upright ticks at five or six places a plate. STILL NOT THE PICTURE'S: ours stand mostly on the lip and at the foot, few on
  // the wall's middle, are orange where the picture's are white, and the wall behind them is a pale satin band where the picture's is clear glass.
  sparkle: { amount: 12, smallAmount: 0, sky: 0, cellShare: 0.03, share: 0.16, size: 0.1, depthShare: 0.15, least: 0.8, tall: 8, top: { cells: 1, times: 0 } },
  /**
   * The lead's order of Dec 5, 2026, 9:12 PM MT (ours a dark matte disc with a pale ring; the approved's a thick clear disc with a bright rim line and a second line
   * under it): the thick edge shows more of the light the top gathers (`edgeLight` 0.3 to 0.8, `edgeTimes` 0.4 to 1, less at the foot, `edgeFootShare` 0.5 to 0.3), the top
   * scatters more of the horizon's light (`topFill` 0.3 to 0.5), and the edge carries two bright lines of the sky's own line (the glass's `slabLine`): `share` of it, one on
   * the rim's shoulder where the face's upward tilt is `tilt`, one on the foot's rounding where it is `footTilt`, each `width` wide in that tilt. By eye at the pairs' size.
   */
  // The 9:43 PM order, (a) (the two lines warm and brightest at the front, fading round the back): `backShare` is the share of the line left where the edge looks away from the eye, `warm` the share of light()'s
  // horizon and sun the line adds of its own colour (the glass's `slabLine.backShare`, `slabLine.warm`; both default to the even, uncoloured line). By eye at the pairs' size.
  // Order of 3:02 AM MT, item 2: the rim's line thinner to the eye (`share` 1.5 to 0.5: it stood blue white where the picture has the dark roll) and the sun's own light on the two lines, brightest on the sun's side with a second place a turn away (`sunSide`).
  // Order of 4:11 AM MT, items 4 and 5: glints at BOTH ends of the rim from the sun's own line (the second place stands across the plate from the sun's side, `turnDeg` 100 to 180, and both are tighter, `tight` 12 to 60:
  // at 12 and a share of 1.0 the second washed the whole wall warm; no second lamp: it is the sun's light of light() on the same two lines), and the lines go round the back on the small plates too (`backShare` 0.15 to 0.45: iPhone's rims read as one line at the front).
  // The lead's order of Dec 6, 2026, 4:47 AM MT, B ("the picture's front rim carries one fine bright line and short glints at both ends"; the warm patches on iPhone's tops). The patch's cause, SEEN on iPhone, one term off at a time: the sun's own light
  // on the foot's line (`sunSide` with `footTilt`): off, the patch is gone. The sun's light is less and tighter, the second place as strong as the first (`amount` 80 to 30, `tight` 60 to 300, `also.share` 0.6 to 1.0), and the rim's line is finer, lower on the lip and
  // brighter (`width` 0.1 to 0.06, `tilt` 0.7 to 0.5, `share` 0.5 to 0.8).
  // The lead's note of 6:33 AM MT (the glass's two options for the rolled lip; "at 0.8 the inner line is a second hoop as loud as the outer one...; 0.2 is nearer. The numbers are yours"): the lip's inner faces carry a fifth of the line
  // (`inward` 0.2: a faint line at the back lip, no second hoop) and the lip takes less of the top's wet fill (`lipWet` 0.6, the glass's `slabRoll.wet`: a darker, clearer roll; MEASURED on Desktop, FRI's top, blue over red 1.69 to 1.51, the picture's 1.53).
  // The lead's ruling of 9:10 AM MT, 3 ("the oval comes off the top face... keep the glint on the rim alone and say how"). SEEN on FRI and TODAY, one term at a time: the oval is the foot's line's sun (the second place, `also`) seen through the
  // top; `also.share` 0 takes the oval and the rim's glint at that end with it, `backShare` 0.2 leaves it, and with no line on the foot (`footTilt` -2: no face tilts so) the oval is gone and the rim keeps its glints at both ends. Taken: the
  // rim alone carries the lines. What it costs: the foot's pale line and its warm glint are gone too (the picture's foot has both); the glass has one sun for the two lines. With the wide roll the rim's line stands at the roll's
  // upper edge, where the picture's is (`tilt` 0.5 to 0.75: at 0.5 it lay half way down the roll).
  // The wall (the lead's ruling of 9:35 AM MT, 2; see `wallRounds`): the foot's line is back, set just under the level (`footTilt` -2 to -0.08), so the near flat wall lies on its upper side: faint under the lip, brightest along the
  // wall's lower edge (the picture's "brighter band along its lower edge"). The sun's side is wide and soft instead of one point (`amount` 30 to 3, `tight` 300 to 6) and stands where the picture's bright place is, right of the middle
  // (`also.turnDeg` 180 to 168; MEASURED: the picture's wall is brightest 90 px right of FRI's middle, the head's point stood 60 px right). The lines' warm share that follows the eye is less (`warm` 0.5 to 0.15): at 0.5 the lit wall was
  // cream all round, the picture's far side is cool. What it costs: the rim's pin point glint is a soft warm stretch now, and the lip's line is less warm on the far side. The oval on the top did NOT come back (SEEN on FRI and TODAY).
  // One share, one width and one sun serve the lip's line and the wall together: the wall cannot be made paler without the lip's line, nor the lip's glint sharper without the wall's (the foot's own share is ordered of the world).
  // The lead's word of Dec 6, 2026, 11:17 AM MT (the wall's far side toward the picture's teal): `warm` 0.15 to 0. MEASURED on FRI, a 6 by 6 px box 60 px left of the plate's middle on the wall's middle line, one
  // term off at a time (LAB stills of 9a2bcd2d): the picture (46, 77, 104), blue over red 2.26; with 0.15 (74, 76, 105), 1.42; with 0 (51, 67, 104), 2.04; the sun's side keeps its warmth (the sun's own line, `sunSide`).
  // The lead's order 1 of 1:59 PM MT, (a) ("two or three short warm upright strokes at the sun's end"): the sun's side as a hard narrow stroke and not a blush (`sunSide.amount` 3 to 50, `tight` 6 to 8000), the
  // foot's line with less of it and thinner (`footSun` 0.35, `footShare` 0.45, `footWidth` 0.2; the world's `747c8e81`). SEEN: ONE hard upright stroke lip to foot at the second place (168 degrees) and a short
  // one at the sun's own end; not the picture's two or three short ones. Wider trials (tight 300 to 1200) were broad bars; `footWidth` 0.3 with `footShare` 0.8 made the wall a flat pale band.
  line: { share: 0.8, tilt: 0.75, width: 0.06, footTilt: -0.08, inward: 0.2, backShare: 0.45, warm: 0, sunSide: { amount: 50, tight: 8000, also: { share: 1.0, turnDeg: 168 } }, footSun: 0.35, footShare: 0.45, footWidth: 0.2 },
  lipWet: 0.6,
  /**
   * The plate's own colour: what it takes of red, green and blue of the light that crosses its thickness once (a tint
   * by absorption along the path, D80). The pictures' plate is blue to teal and lighter than the sea beside it
   * (MEASURED, lead's piece 6: I01 top (71, 86, 125), wall (38, 75, 116); I12 top (85, 106, 139), wall (44, 68, 82);
   * approved Desktop 01, mean of the seven: top 2.75, wall 1.37, rim line 3.46 times the sea beside). A starting number.
   */
  // Order of 3:02 AM MT, item 2: the wall teal as the picture's (red and some blue taken along the chord: [0.03, 0.015, 0] to [0.25, 0, 0.2]).
  // Order of 4:11 AM MT, item 6 (the night row's tops leaned teal green with the tint of [0.25, 0, 0.2]): the tint is back at the cut's.
  tintAcross: [0.03, 0.015, 0.0],
  ripple: { slope: 0.07, waveShare: 0.3, reachShare: 0.45 },
  /**
   * The lead's D199 (the plate as clear wet glass, the 8 drops by formula, no draw more): eight drops standing on the
   * top inside a ring (`ringShare` of the plate's width), each `radiusShare` of the width across its half, the most
   * slope of a drop's dome in the top's mirror (`slope`) and the share of the top's dew gone inside a drop (`clear`).
   * Their places are the glass's formula (a sunflower's), not the picture's own places. Starting numbers, by eye.
   */
  // The first look's fault 74 ("the disc tops are speckled with dots", "brown specks that read as dirt"): a drop's dome is half as steep in the top's mirror (`slope` 0.6 to 0.3), so it is a soft bead and not a dark dot. By eye.
  drops: { ringShare: 0.38, radiusShare: 0.022, slope: 0, clear: 0.5 },
  /** How far behind the rolled rim and the foot's rounding their leaving rays are landed, metres: near, so a rounding 2 mm across does not read the picture 2.5 m off and off the frame. */
  roundReachM: 0.06,
  /**
   * The body the glass draws it as: a solid slab (the small bodies' glass, D80). Its flat faces are given
   * SMALL_GLASS.flatRadiusM and its thickness is told to the glass, so a ray goes in at the top face, across the
   * thickness and out by the parallel face with its direction kept: the plate shows what lies under and behind it,
   * shifted a little, and its top mirrors the sky by Fresnel as still water does. The rolled rim, the fine ring and
   * the foot's rounding bend by their own radii.
   */
  body: 'solid',
  /** Steps round the plate and along each rounding. */
  steps: 64, arcSteps: 6, rimSteps: 16,
  /** MOTION 2.5: rise and sink as a share of the width, tip in degrees, 1 cycle a loop, each plate this share of a loop behind its upwind neighbour. */
  riseShare: 0.015, tipDeg: 0.8, cycles: 1, lagShare: 1 / 7,
  /**
   * The rise and tip are tied to the sea state (MOTION 2.5: "up to plus or minus 4% and 2 degrees"; the lead's D127 item 5,
   * the stager's reading): straight in MOTION 2.2's wave height from the quiet sea (2 mm) to the roughest (100 mm).
   * `seaRows`: 2.2's table, each row its wind from and to, mph, and its height from and to, mm (the first row's "up to
   * 2 mm" read as 0 to 2; the last row's top wind is not given by the kit, 60 mph is a reading). The sea is the water
   * builder's: when its module hands out a wave height, read that and drop these rows.
   */
  riseShareMost: 0.04, tipDegMost: 2, seaQuietMm: 2, seaMostMm: 100,
  seaRows: [[0, 3, 0, 2], [4, 12, 5, 10], [13, 24, 20, 35], [25, 38, 50, 70], [39, 60, 80, 100]],
  /** The tip leads the rise by a quarter cycle: a float tips to the slope of the swell, which is steepest as it rises. */
  tipLead: 0.25,
  /** MOTION 2.5, reduced motion: rise and tip at half size. */
  reducedShare: 0.5,
} as const;
/**
 * THE TURN OF A PLATE OF A ROW OTHER THAN THE WEEK'S (the land's `dome-plates`, by import of the plates' drawer; the lead's ruling of Dec 7, 2026, 9:30 PM MT, B, on the land's sheet beside approved 16): the Week's whole
 * turn, and the rolled rim's radius never more than a third of the plate's thickness. A dome's plate is 0.05 of its width thick: with the Week's roll (0.05 of the width) the roll was as high as the whole plate, a fat round
 * tube with no wall; capped, it is a thin clear disc with a wall and a fine rolled lip. THE WEEK'S PLATES DO NOT TAKE THE CAP: they are 0.13, 0.149 and 0.153 of their width thick (src/scenes/now/settings.ts,
 * `PLATE_THICK_SHARES`), so a third of the thickness is 0.0433, 0.0497 and 0.051 of the width against the roll's 0.05: the cap would thin Desktop's lip by 13% and iPad's by 0.7%, on plates fitted to their pictures.
 */
export const PLATE_THIN: PlateTurn = { steps: PLATE.steps, arcSteps: PLATE.arcSteps, rimSteps: PLATE.rimSteps, rimMostThickShare: 1 / 3 };
/**
 * A THIN PLATE'S LIT RIM (the land seat's find of Dec 14, 2026, 9:46 PM MT, on the lead's D1919: "the white stepped disc with jagged edges" under the fog jar on iPad). A row other than the Week's (the jars'
 * base steps, drawn once a step by src/world/land/dome-plates.ts) took the Week's plate's lit rim, `PLATE.rim` 0.6: on a thin step every face is rim, so under Fog at 1:00 PM the whole step read white over
 * the fog, and at dusk it read pale blue, about twice the approved iPad 16's dark blue glass. Found by knock-out on iPad (the edge's fill and share, the top's fill, the sheen, the points and the top's
 * mirror gave no such change; the rim at 0 took the white away). 0.1: the step is grey glass in the fog and dark blue glass at dusk, its warm points kept; at 0 the steps ran into one dark slab at dusk. The Week's own plate
 * keeps `PLATE.rim`. By eye, iPad, 16 lab stills.
 */
export const PLATE_THIN_RIM = 0.1;

// The icon over a plate. MEASURED by eye on approved Desktop 01 Now, the row as the app shows it, at full size with a
// ruled grid (about 2 CSS px either way): the plates are 129 to 134 CSS px wide; the sun is 91 px from ray tip to ray
// tip across (0.69 of its plate), the cloud 92 px (0.70), the sun behind its cloud 90 px; the icon's middle stands
// 53 px over the middle of its plate's top face (0.40 of the plate's width), so its foot stands 0.06 over that face.
export const ICON = {
  /** The icon's width as a share of its plate's width, on every layout (the lead's ruling of Dec 8, 2026, 3:51 PM MT, way (i); the stage's box on iPad is 0.64 and is not the drawn size). */
  spanShare: 0.68,
  /** How far the icon's foot stands over the middle of its plate's top face at rest, as a share of the plate's width. The icon is placed from its plate, which the drawer has lowered into the water. */
  // The lead's order of Dec 5, 2026, 10:18 PM MT, item 5 (the bodies nearly touch their plates, as the picture): 0.085 to 0.035, on every layout (approved Desktop 01 and iPhone 01: the sun's lowest ray and the drops reach the plate's top). By eye on the three layouts.
  // The lead's rulings of Dec 8, 2026, 2:56 and 3:27 PM MT (the lab cell of sheets 75a to 75c: at 0.035 our suns stood 7.5 and 9.8 px low of the picture's on Desktop, 4.6 on iPad, 2.1 on iPhone, by the
  // tools' hand measure at frame 600, and the rain clouds 10 to 13): the gap by layout, as the stage's side is, since the pictures do not stand their icons at one share. MEASURED in the lab: Desktop
  // 0.065 (FRI 1.0 high, SUN 1.8 low), iPad 0.075 at its smaller box (SUN 0.6 low), iPhone 0.05 (0.1 low, 0.3 high).
  // Way (i) (Dec 8, 2026, 3:51 PM MT): iPad's span is 0.68 of the plate again, 0.04 more than the box the 0.075 was fitted at, and the icon's middle stands half the span over its foot: 0.075 to 0.055
  // keeps every iPad icon's middle where the lab cell put it.
  gapShares: { desktop: 0.065, ipad: 0.055, iphone: 0.05 },
  /** MOTION 2.4: `hover` at rest is plus or minus 1% of the icon's height, 1 cycle a loop; 7.2: each plate's starts this share of a loop after the one on its left. 7.2's 3% is the pointer's state alone, owed with the keeper's touch (the lead's D127 item 5). */
  hoverShare: 0.01, hoverCycles: 1, hoverLagShare: 1 / 7,
  /** A shell's wall as a share of the lobe's radius. METHOD part 1 says 4%; the pictures of the icons show a wall near a tenth of the lobe, and the large cloud's is set from its picture the same way. */
  wallShare: 0.1,
} as const;

// The sun. MEASURED by eye on icons/platform I01 at full size (the sun is 640 px from ray tip to ray tip): 14 rays read there (12 now, counted on approved Desktop 01, see `rays`)
// (the kit's 12 are the large Sunny showcase's, MOTION 4.5; this picture is the small sculpture's own); the ball's
// radius 150 px (0.235 of the whole), a thin ring round it to 165 px; a ray's foot about 55 px wide and its tip
// about 20 px, round; the tips stand 292 to 330 px from the centre, read clockwise from the top one.
// The lead's order of Dec 5, 2026, 10:52 PM MT, item 3 ("the sun's ball: a lighter amber, without the dark top"): glow
// 6.5 to 8.0, glowReach 0.5 to 1.2, coreReach 0.22 to 0.3 and coreLeast 0.08 to 0.2, so the one inner light reaches the
// ball's top (at coreLeast 0.3 the ball read as a flat disc). Item 4 ("rays ... as clear glass: one rim highlight, not two
// tan lines"): raySide 0 to 0.8 (one side of a ray takes the bright line), rim 2.0 to 3.0, rayLight 0.24 to 0.06,
// rayPale 0.36 to 0.4, rayEdge 0.15. With less of the inner light led into them the rays' middle shows what lies behind.
// The lead's order of Dec 5, 2026, 11:24 PM MT. Item 2 (the ball: a clear shell darker at its limb, the fire inside graded dark red
// to bright yellow): glow 8.0 to 11.0, coreReach 0.3 to 0.24, coreLeast 0.2 to 0.1, so the core is bright and the body's edge falls to
// a tenth of it. NOT made here: the fire off centre toward the sun's side and the swirl arms (both need a line in the glass).
// Item 4 (the rays' middle toward 1.51 over the sea and 1.39 edge over middle): rayLight 0.06 to 0.14, rim 3.0 to 1.8. MEASURED in the report.
/** The week row's lone sun's ray (`SUN.rowAlone`, below): a spike, fattest at the ball. Its round end 0.42 to 0.385 of the foot, and the top ray no longer than the others' middle (`reach` 0: `SUN.reach`'s 1
 * to 0.95): the rays' build cell (the lead's D449 item 4 and D450 (3), Dec 10, 2026, 11:02 PM MT), numbers with `SUN.rowAlone`. */
const ROW_SPIKE = { rayNeck: 1, rayBelly: 0.05, rayTipShare: 0.385, reach: { 0: 0.95 } } as const;
export const SUN = {
  // The lead's order of Dec 5, 2026, 9:43 PM MT: counted again on approved Desktop 01 Now, FRI's and SUN's suns at 3 times: 12 rays each, one every 30 degrees, one straight up,
  // all near one length (the top one a little the longest), straight. The row's picture is the one followed (icons/platform I01, the single sculpture, was read as 14).
  // The 9:43 PM order, (c): COUNTED at three times the size on approved Desktop 01, FRI and SUN: 12 rays each, every 30 degrees, one straight up, near equal in length (the top a little the longest), straight,
  // widest at the foot where they meet the ball's ring, a point at the tip. Ours stood at 14 leaf-shaped rays with a gap (the icon picture I01 was read as 14 earlier and was not recounted this round).
  // So: 12, the foot at the ball's rim (`rayFromShare` 0.286 to 0.268, the ball 0.27), widest at the foot and narrowing by `rayTaper` to a small round point (`rayTipShare` 0.4 to 0.15; see `sunRaysMesh`).
  // The lead's order of Dec 5, 2026, 10:18 PM MT, item 2 (a glass ball with the glow inside, a rim line, no dark cap; the rays thin and clear): the light's bell taller and under the middle too (`glowReach` 0.26 to 0.5, `glowUnder` 0.3 to 0.5), a tighter core
  // in a less bright body (`coreReach` 0.5 to 0.22, `coreLeast` 0.15 to 0.08, `glow` 9 to 6.5), the ball's own line stronger (`ballRim` 2 to 5). The rays' taper MEASURED in px on approved Desktop 01, FRI, the top ray, width at half of its
  // light every 4 rows from the tip: 4 6 8 10 12 14 14 16 over 32 px, straight sides. Ours stood 3 to 15 with a hollow side; now straight (`rayTaper` 1), tip a quarter of the foot (`rayTipShare` 0.25), foot `rayFootShare` 0.05:
  // 5 7 8 9 12 13 14 15 over 32 px. The foot is NOT narrower than before: the measure says the picture's foot is as wide as ours was. Their edge line lower (`rim` 7 to 2.0, `rayEdge` 0.55 to 0.15, `rayLight` 0.33 to 0.24) for the picture's edge over middle 1.39.
  // The lead's ruling of Dec 8, 2026, 3:59 PM MT (fault 260): the kit counts 14 rays on I01 (4.4; MOTION's table of moves: 25.7 degrees a loop) and the approved I01 shows 14 where ours had 12.
  // The icon's sun has 14; a kind's sun at the sculpture's size keeps the 12 of its own picture (MOTION 3.1; `kindRays`), which takes the first 12 of the two rows below as before.
  // The lead's ruling of Dec 8, 2026, 10:58 PM MT, item 4 (RAYS TWELVE, 10:27 PM: "for every sun of the family, Search's row suns with it"; 11:48 PM: one count, one shape, one head): the three
  // approved Now pages show 12 on FRI's sun (counted by lab/family/rays.py on Desktop, iPad and iPhone 01), so the icon's sun has 12 again and the two rows below end at 12. The 14 of fault 260 is struck.
  rays: 12, kindRays: 12,
  /** The rays' reaches read off I01 as shares of the longest, clockwise from the top. EVERY RAY TAKES THE ONE REACH OF THE SUN'S BOX (geometry.ts, `sunReach`; the lead's ruling D1188 of Dec 13, 2026, and D1214 item 2 (b): the rays are built alike so
   * the turn closes), and none is bent: the list of bends that stood here (by eye off I01, 0 to 0.02 of a ray's length either way) left with that ruling. */
  reach: [1, 0.93, 0.96, 0.94, 0.92, 0.95, 0.97, 0.93, 0.95, 0.92, 0.96, 0.94],
  /**
   * Shares of the sun's whole width (twice the longest ray's reach): the ball's radius, the ring's centre line and its
   * tube's radius, where a ray starts and the longest ends, a ray's radius at its widest, and its round tip's radius
   * as a share of that. MEASURED on approved Desktop 01 Now (the row's picture is the one followed): the ball is 54 CSS
   * px across where the sun is 91 px across its side rays, so its radius is 0.27 of the whole width below.
   */
  // The lead's yes of Dec 8, 2026, 6:31 PM MT (the lab cell of 6:27 PM, draw a2, beside approved Desktop 01 Now's FRI and SAT at 3x: "a2 is the nearest by shape only: larger ball, shorter plumper
  // rays"): the ball 0.27 to 0.30 of the whole width, the rays from 0.268 to 0.305 (a hair off the ball, as the picture's stand at its wall; rooted inside it, 0.285, a ray's foot stood before the
  // ball's limb as a dark notch), the foot at medium size 0.05 to 0.052, the tip 0.25 to 0.4 of the foot (a club, not a blade). The picture's rays reach about 1.5 ball radii from the middle, ours
  // stood at 1.85 and stand at 1.67 by these shares; the ball's size on the screen is kept by `aloneShare` and `behindShare` below. Shape alone: no text, the swirl and the fire as they stood.
  // CORRECTED Dec 8, 2026, 7:26 PM MT (the ruler kept at lab/family/rays.scratch.py; the "about 1.5" above was a misreading): FRI's rays on the approved Now pages reach 1.64 ball radii on Desktop
  // (tips 91 px, ball 55.5; the top ray alone 97), 1.70 on iPad (68, 40) and 1.83 on iPhone (55, 30). Ours by these shares read 1.62, 1.63 and 1.64. The lead's ruling of 7:31 PM MT, point 4: the
  // small sun (iPhone's row is the one of the three drawn at the word `small`) keeps the longer reach it had, 1.85 by the shares. The reach is given to the rays' far end and not to the ball: 0.556
  // over 0.30 is 0.5 over 0.27, the ball's size on the screen stays. It is the ROW's own shape, `rowSmall`, handed by the plates' icons' drawer to an icon over a plate alone (the lead's rule of 8:18 PM MT: the word is
  // taken where it brings a sun nearer its picture). The small icons' seat asks `iconPieces` without it: its hour ring's sun (picture's tips 50.0 px on iPhone 01, ours 56.7) and the pillars' suns of /week on
  // iPhone 03 (this drawer's, no plate under them) went away from their pictures with the longer rays (62.5; FRI 72.6 beside SUN's 67.7 on one page), so they keep `rayToShare`.
  // THE CLUB (the lead's ruling of Dec 8, 2026, 10:58 PM MT, item 4 (v): "the picture's rays are CLUBS (narrow at the ball, widest about 0.4 of the way out, a round tip)"): an icon's ray leaves the
  // ball at `rayNeck` of its widest, is widest from the first ring to `rayBelly` of the way out, and from there falls by the power `rayRound` to a round tip `rayTipShare` of its widest (`sunRaysMesh`).
  // By eye at 3x beside the three pictures in four grabs (Dec 9, 2026, 12:20 to 12:45 AM MT): straight sides were a kite; a root (0.5) a fat petal; 0.7 with the ray slimmer (`rayFootShare` 0.04 to
  // 0.035, small 0.044 to 0.039: the picture's top ray on Desktop 01 is 11.7 px at its widest, ours stood 13.3) is the nearest. The ray begins a little inside the ball (`rayFromShare` 0.298 to
  // 0.294). STILL WRONG: a hair's dark gap between a neck and the ball's bright line on the three sizes; the picture's belly a little nearer the ball. A kind's sun says belly 0 and keeps its pin.
  // MEASURED on FRI, frame 600, picture | this (lab/family/rays.py, T 12, the tips' reach in px): Desktop 90.8 | 89.2, iPad 67.8 | 66.7, iPhone 53.5 | 52.6 (`rowSmall` 0.556 to 0.54).
  // THE RAY IS A SPIKE WITH A NARROWER ROOT (the lead's ruling of Dec 9, 2026, 4:16 AM MT, way (b), over his club of 3:59 AM whose belly at 0.65 read as a paddle): set from the picture's own read
  // (approved Desktop 01 and iPhone 01 Now, FRI; widths on 18 rings between the ball's outline and the tip, typed inline in the report of 4:10 AM MT): widest at 0.20 and 0.25 of the way out, the
  // first ring (0.1 of the way out) 0.77 and 0.82 of the widest, the width at 0.95 of the way out 0.37 and 0.50 of it. The three names, each a share along or across THE RAY'S OWN LENGTH, which
  // begins `rayFromShare` from the middle, just inside the ball: `rayBelly` 0.65 to 0.28, where it is widest (0.23 of the seen way out on Desktop, 0.18 on iPhone, whose ball is larger);
  // `rayNeck` 0.6 to 0.5, its width where it begins over its widest (so 0.78 of the widest at the ruler's first ring on Desktop); `rayTipShare` 0.3 to 0.5, the round end's radius over the widest's
  // half width (so 0.40 of the widest at 0.95 of the seen way out). The side's rings follow the belly (`sunRaysMesh`); the triangles as they were.
  ballShare: 0.3, rayFromShare: 0.294, rayToShare: 0.5, rowSmall: { rayToShare: 0.54 }, rayFootShare: { medium: 0.035, small: 0.039 }, rayNeck: 0.5, rayBelly: 0.28, rayRound: 0.7, rayTipShare: 0.5, rayTaper: 1.0,
  /** The rays turn one ray spacing a loop (MOTION 3.1 and 4.5: Rays turn), so the loop closes on itself. */
  turnsPerLoop: 1,
  /** The sun's height, degrees, of the picture the fire's light was fit on (the showcase's dusk, 7.5), and the steps the fire is drawn in under that height (index.ts, fireShare); `nightFall` the power by which the fire falls as the exposure rises (1: fire times exposure the same at every hour). */
  fitSunDeg: 7.5, lightLevels: 64, nightFall: 1.15,
  /** The ball's seed bubbles (kit/spec/MOTION.md: "a gold swirling core with seed bubbles", fixed in the glass, glinting only as it turns; the lead's seventh order, item 3): up to four, each [x, y, z, radius] in shares of the ball's radius about its middle, drawn by the glass's own `bubbles` (src/world/glass/dress.ts). `gain` the whole amount, `fill` and `rim` the faint face and its brighter outline, `tight` the hard point's tightness. MEASURED by eye on the approved Sunny icon: three or four small rings low and left of the core. */
  bubbles: { at: [[-0.34, -0.2, 0, 0.05], [0.3, -0.36, 0, 0.04], [-0.08, 0.36, 0, 0.032], [0.4, 0.16, 0, 0.028]], gain: 400, fill: 0.2, rim: 0.9, tight: 40 },
  /**
   * The amber of the sun's body: what the glass takes of red, green and blue across the body's own middle (the way
   * through the body alone is reckoned, its denser skin counted `skinTimes`). Starting numbers, fitted by eye and by
   * the thirds of icons/platform I01.
   */
  amberAcross: [0.1, 0.6, 30.0],
  /** The sun's whole width as a share of the icon's span, alone (I01: its side rays, 0.93 of the longest, then span the icon) and behind a cloud (I03). */
  // The lead's ruling of Dec 8, 2026, 2:56 PM MT, item 3: Desktop's lone sun's ball to the picture's 110 px (ours 103.8 by the tools' hand measure at frame 600): `aloneShare` 1.08 to 1.145, the whole sun
  // (the picture's is larger tip to tip too), which leaves the cloud's width. On iPad the picture's sun is 0.70 of Desktop's and ours about 0.78 with its smaller box: still wide there.
  // `behindShare` 0.76 to 0.875 with I03's places (Dec 8, 2026): the picture's ball behind the cloud is about 40 px in radius on Desktop's SAT where ours stood 33.5 (read on the grid: its top and right edge).
  // With the ball at 0.30 of the width (Dec 8, 2026, 6:31 PM MT, above) both fall by 0.27 / 0.30, so the ball keeps the size the rulings above gave it: 1.145 to 1.03, 0.875 to 0.79.
  aloneShare: 1.03, behindShare: 0.79,
  /** The lone sun's size on the week row by layout, times `aloneShare` (the lead's ruling of Dec 8, 2026, 3:51 PM MT, way (i)): the row's span is 0.68 of the plate on every layout again, so iPad's clouds
   * are the picture's width, and iPad's lone sun alone is smaller: its ball the picture's 80 px (0.70 of Desktop's 110).
   * READ AGAIN Dec 8 and 9, 2026 by first exit (lab/family/ball_exit.py: the first radius on 720 directions where the amber ends, so a ray's foot does not count as ball; the lead's term of
   * 10:58 PM MT, item 4 (i): the ball within 2 px of the picture's on each size and never smaller): FRI's ball radius on the approved Now pages 56.25 px on Desktop, 41.75 on iPad, 31.00 on
   * iPhone; ours stood 54.50, 39.25 and 30.25 (at 1, 0.87, 1) and stood 57.00, 41.50 and 31.25 at 1.046, 0.92 and 1.035.
   * MENDED Dec 9, 2026 (the lead's ruling of 2:22 AM MT, items 1 to 4: a ball passes only when both rulers and the eye at 3x agree): that ruler reads where the amber ends, and our ball's bright
   * line stands outside its amber, so by the eye at 3x the ball stood 3 to 4 px too big on Desktop and up to 3 on iPad. The second ruler (lab/family/ball_light.py: the outline by light, the
   * middle by a circle fitted to our sharp edge) on the same pages, picture | at 1.046, 0.92, 1.035 | these: Desktop 55.00 | 59.49 | 57.13, iPad 42.50 | 43.32 | 41.76, iPhone 32.00 | 31.44 |
   * 32.10; the first ruler 56.25 | 57.00 | 54.50, 41.75 | 41.50 | 39.75 (on iPad it is drawn aside by the row's gold halo: not a size), 31.00 | 31.25 | 31.75. By the eye at 4x the outline
   * lies on the picture's circle on Desktop and iPad. Desktop 1 to 0.985 (the lead's ruling of Dec 9, 2026, 2:56 AM MT, item 1: by the eye at 3x the ball stood about 1 px big; the outline by
   * light 57.13 px times 0.985 is 56.27, the picture's 56.25 by the first ruler). The lone sun over a plate alone: no other sun reads this. */
  aloneTimes: { desktop: 0.985, ipad: 0.89, iphone: 1.035 },
  /** The lone sun's rays' far end on the week row by layout (the same ruling, item 2: the ball smaller, the tips where the picture's are), handed by the plates' icons' drawer in `rowSmall`'s
   * place to I01 alone. MEASURED on FRI, frame 600, picture | this (lab/family/rays.py, T 12, the tips' reach in px): see the head's message.
   * `rings` 12 on iPhone (the lead's yes of Dec 9, 2026, 2:22 AM MT, item 5): the small ball's profile has 6 rings, so its outline stood a twelve-sided polygon (flat 3.41 in 100, MEASURED by the
   * small icons' seat); with 12, +144 triangles (I01 small 552). Desktop's 0.541 to 0.537 (Dec 9, 2026, 4:09 AM MT; rulers lab/family/rays.py 12 and ball_light.py on the approved Desktop 01 and the head's own still): the ball 0.985 on Desktop alone, and the club's rounder end is lit to its tip, so the tips read 92.8 px at 0.549 against the picture's 90.8, and 90.6 at 0.537. iPad and iPhone keep their shares (iPhone's tips 54.1 against 53.5, inside the ruler's 1 px). The lone sun alone: `SUN.rings.small` 12 put I14 small at 1,340 triangles, I29 at 1,260 (METHOD part 15: 1,200), so it stays 6. */
  // THE LONE SUN'S RAY IS A SPIKE (the lead's word of Dec 9, 2026, 6:09 AM MT: the club of Dec 8 is withdrawn for the week row's lone sun; the picture wins on what is seen). Read ACROSS the ray
  // (lab/family/ray_line.py, the width in px, median of the twelve, at 0.05, 0.15, 0.25, 0.4, 0.6, 0.8 of the seen way out) the picture's ray is fattest AT THE BALL and narrows all the way:
  // Desktop 15.3, 14.8, 13.8, 12.2, 10.2, 7.8; iPad 11.7, 12.0, 11.3, 10.2, 9.2, 7.0; iPhone 9.5, 9.2, 8.8, 8.2, 5.8, 4.3. The club stood 9.9, 12.0, 12.5, 11.8, 10.8, 9.0 on Desktop and 5.1, 6.8,
  // 7.8, 6.8, 6.8, 5.5 on iPhone: a leaf off the ball. So, for I01 over a plate alone (`ROW_SPIKE`): it leaves the ball at its widest (`rayNeck` 1), the fall begins there (`rayBelly` 0.05), and
  // the foot is the picture's by layout (`rayFootShare`). The end by the eye at 3x and NOT by the cut at 0.8 (the lead's ruling of 6:39 AM MT): at 0.3 of the widest the rays read as thorns, at
  // 0.42 as spikes with a round end, though the cut reads our end wider than the picture's. Every other sun, Sunny's and the row's suns behind a cloud, keeps the club.
  // THE RAYS' BUILD (the lead's D449 item 4, D450 (3) and (4), Dec 10, 2026, 10:50 to 11:05 PM MT; cells R2 on Desktop, P_now on iPad, F_now on iPhone, lab over tree 37). Read ACROSS the ray at 3, 7, 11,
  // 15, 19, 23 px from the ball's outline (the edge at 45 levels summed off the sea, median of the clean rays, FRI), picture | this: Desktop 16.2 16.0 14.0 12.5 11.2 10.0 | 15.6 15.0 14.2 13.8 13.4 12.0,
  // tips 92.0 | 90.5 px from the middle (the top ray 93 | 91; it stood 97); iPad 14.6 13.4 13.0 10.5 9.8 7.6 (SUN's sun 11.2 11.5 10.9 10.1 8.4 7.4) | 13.0 12.2 11.2 10.2 9.0 7.5, tips 69 and 67 | 69;
  // iPhone, to 19 px, 11.2 9.8 9.0 6.5 5.8 (SUN's 12.2 10.6 8.9 6.9 6.8) | 11.1 9.9 8.4 7.1 5.5, tips 53 and 54 | 53.5 (the tree's stood 9.5 8.9 7.8 6.8 5.0 and 55.5). So: the far end one share on the
  // three layouts (`rayToShare` 0.537, 0.529, 0.552 to 0.53), the foot Desktop's 0.043 to 0.047, iPad's 0.048 to 0.047, iPhone's 0.047 to 0.056. KNOWN DIFFERENCE CARRIED: the outer half of Desktop's ray
  // stands 1.3 to 2.2 px fat (the fall's power, `rayRound`, is every sun's and is not moved here).
  rowAlone: { desktop: { rayToShare: 0.53, ...ROW_SPIKE, rayFootShare: 0.047 }, ipad: { rayToShare: 0.53, ...ROW_SPIKE, rayFootShare: 0.047 }, iphone: { rayToShare: 0.53, rings: 12, ...ROW_SPIKE, rayFootShare: 0.056 } },
  /** THE ROW'S SUN BEHIND A CLOUD IS A SPIKE TOO (the same cell, R2; the lead's D450 (3): "SAT's club under Y3 goes to wires: yes, that is part of the rays' build"): the club at this size, under the row's
   * dress, stood as wire leaves off the ball (7.0 px at the foot for the picture's 15 to 18). Laid by the drawer over the shape such a sun has (`rowSmall`'s far end where it is small, else the icon's own):
   * it leaves the ball at its widest, the fall begins there, a fatter foot and a smaller round end. MEASURED on Desktop, SAT, two clean rays, at 3 and 11 px from the ball: 18 px or more and 11.5 (the
   * picture's 15 to 18 and 15.8). DRAWN on I03 alone (SAT and WED of the staged week). UNKNOWN, NOT DRAWN: the other codes whose body behind is a sun take it by this rule over a plate: I02 and I04 (`PAIRS`), I14 and I18 (`TRIOS`).
   * Over a plate alone: This Week's suns over their pillars keep the shape they had (the lead's D452, Dec 10, 2026, 11:38 PM MT). */
  rowBehind: { rayNeck: 1, rayBelly: 0.05, rayFootShare: 0.06, rayTipShare: 0.34 },
  /** THE WEEK ROW'S SUN ALONE: the dress of a sun that stands over a plate (I01 and the suns of I02 and I03 on Now's row), laid over the icon's by the plates' drawer (index.ts, `rowSunDress`). The lead's
   * rulings of Dec 8, 2026, 10:30, 10:49 and 10:58 PM MT: ONE sun takes it; Sunny's and Hot's heroes, the Sun page's sun, the SUNSET icons and every small icon's sun keep the numbers above (MEASURED on the
   * suns' sheet of 10:45 PM: the dress moves each of them away from its picture). The world's two forms carry it (src/world/glass, `fire.gold` and `fire.coreDeep`; agent/world-suns 0ab81475).
   * `glow`: the fire's light, times the icon's (20 to 16). `green`: what the amber takes of green across the body, times the icon's (0.6 to 0.30: the body's edge a dark orange, not olive).
   * `rimTint`: the ball's and the rays' lit lines in gold, not white (the glass's own name). `fire`: the glass's own names: `gold` [share, floor, span] takes that share of the red over the floor off the
   * blue (a deeper orange where the body is bright), `coreDeep` colours the light more away from the core, the core wide, low and right (`coreReach`, `coreAt`), the light's bell short (`reach`), nothing
   * under it, no hard point, no swirl of threads. The seed bubbles go with it: the picture's ball has fine grain and no rings (the grain is form, not built).
   * MEASURED in the lab (t1 with the tint, Desktop, FRI, frame 600; lab tree fdaace4b with these numbers by hooks, the sun unturned): the picture's three places (245,176,70) | (206,96,16) | (249,224,158),
   * ours (235,161,72) | (208,119,17) | (249,221,162): 6.3 off a channel in the mean (the tree's dress 18.7). The whole ball inside 0.9 of its radius, blurred 2 px: 24.8 off in the mean, 34.5 in the worst
   * of eight directions (the tree 43.9 and 63.2).
   * KNOWN DIFFERENCES CARRIED (the lead's word of 10:58 PM MT): the upper band's blue stands 0.7 of the picture's; the south-west is a cream blob of the wide core where the picture's is a dark orange;
   * the olive line at the body's edge is 37 px long (the tree 35; without the tint 112). The picture's heart is a small streaked flame at a quarter of the radius and its wall has two edges: form, not
   * numbers, not built. The core stands off the ball's middle, so it stands UNTURNED while the rays turn (`coreUnturned`, the glass's own name, agent/world-suns 523b2830; the lead's ruling of Dec 9, 2026, 12:04 AM MT:
   * no head goes with the swing; the lab's cell stood unturned by a hook).
   * THE RAYS UNDER IT (the lab's base Y3, the lead's D449 item 1, Dec 10, 2026, 10:50 PM MT; Y5 on FRI, SAT and SUN of Desktop 01): `rayRimThin`, the power that thins the rays' lit lines to their edges (the icon's 1.0 to
   * 0.4: wider lines; the ball's own line is not touched); `rayLight`, the inner light led into the clear glass, times the icon's (5: 0.03 to 0.15); `fire.rootEdge` 1, that light gathered at a ray's edges and tip; `fire.raySide` 0.3, the bright line on
   * both edges of a ray. By eye beside approved Desktop 01, iPad 01 and iPhone 01: the tree's rays stood as flat olive or grey blades, these as clear rays with pale edges. KNOWN DIFFERENCE CARRIED: they are
   * outlines still, colder than the picture's rose glass lit across its whole width (the glass's, the world's). THE FIRST WRONG OF EVERY SUN IS NOT IN THIS: the ball stands as an opaque lamp where the
   * picture's is clear amber glass that turns the horizon over (the lead's D452, item 8). */
  row: { glow: 0.8, green: 0.5, rimTint: [1, 0.55, 0.3], rayRimThin: 0.4, rayLight: 5, fire: { gold: [0.084, 0.4, 2], coreDeep: 20, coreReach: 0.4, coreLeast: 0.05, coreAt: [0.2, -0.24, 0], coreUnturned: 1, reach: 0.45, under: 0, glint: 0, swirl: undefined, rootEdge: 1, raySide: 0.3 } },
  /** The core's glow breathes this share either way, one cycle a loop (kit/spec/MOTION.md 3.1, Ambient: 4%): Sunny's sun alone, by the level told to its fire. */
  breath: 0.04,
  steps: { medium: 24, small: 12 }, rings: { medium: 12, small: 6 }, raySteps: { medium: 10, small: 4 },
  /**
   * The sun is one body of glass, one mesh, one draw (the lead's piece 5): a clear ball with clear rays, and inside
   * the ball an amber body with the one inner light of the family low in it (METHOD line 73: the sun sculpture's
   * glow). Shares of the ball's radius unless said.
   * - `bodyShare`: the amber body's radius; the rest is clear glass round it. The ball magnifies what is in it by
   *   the glass's bend (1.5 about), so a body of 0.6 is seen 0.9 of the ball wide, inside a thin clear shell.
   * - `skinShare`, `skinTimes`: the body's skin, as a share of the body's radius and how many times as dense: the
   *   darker red-brown ring at the body's outline.
   * - `glow`: the inner light, white, linear; `glowLow`: how far under the middle it sits; it is full at that level
   *   and under it and falls above it as a bell `glowReach` wide; `climb`: the amber colours it by this many times
   *   the way it climbs from the body's foot. So the body runs from dark red-brown at its top through orange to
   *   yellow at its foot. FITTED to icons/platform I01 down the ball's middle (red falls from its most, a tenth under
   *   the middle, to a thirtieth at seven tenths above; green against red rises twentyfold from top to foot). It
   *   is entered in light() as a nearby light (`sunLights` in index.ts hands each sun's ball to `setNear`): the cloud's mass
   *   and the plate's wet top read it there (`CLOUD.milk.near`, `PLATE.topNear`), and no receiver takes it any other way.
   * - `coreReach`, `coreLeast`: the light has a core (the lead's D145: a bright core, not a flat disc): brightest
   *   where the sight passes nearest its place, falling as a bell `coreReach` of the ball wide to `coreLeast` of
   *   itself at the body's edge. With it `bodyShare`, `glow`, `glowReach`, `climb`, `root` and `amberAcross` were
   *   refitted BY EYE to the sun of the Desktop picture's row (amber glass, a bright core, a clear warm ring, cream
   *   rays), which is paler than icons/platform I01: the thirds no longer match I01's (MEASURED: mean 177, 106, 63
   *   against I01's 159, 75, 29).
   * - No share of that light is led into the clear glass outside the body by a number of the family's (the glass's
   *   `fire.root` is handed 0): what stands by the sun is lit by it through light() only.
   * - `blur`: the body keeps no image of what is behind it.
   * - `glint`, `glintPower`: the sun of light() seen through the ball, one small hard point (it stands low and to the
   *   side away from the sun, as a ball turns its picture over).
   * - `dome`: the least share of the sky's mirror on the ball's upper half (the picture's purple top).
   * - `rim`: the bright lines' amount on the rays, times the glass's own; `rayRimThin`: the power that thins them to edge lines (1: the glass's own, which floods a ray
   *   so thin with cream); `ballRim`, `ballRimThin`: the ball's own
   *   line, its amount and the power that thins it to the shell's width.
   */
  // The lead's D165 (the ring thin and warm, not a grey band; the rays to the bound; the hot point): the body wider in the ball (0.57 to 0.63), the inner light's share in the clear glass up and reaching the rays' tips (`root` 0.1 to 0.2, `rootReach` 0.2 to 0.5), the core tighter and stronger (`coreReach` 0.4 to 0.25, `coreLeast` 0.25 to 0.12, `glow` 6 to 9), the rays' lines 15 to 20. One inner light still: no lamp of the rays' own.
  // The lead's D178 (a clear shell with a dark red line at its edge over a hot amber core and one crisp glint): the skin
  // deeper (`skinTimes`), the core tighter and lower (`coreReach`, `coreLeast`), the amber's blue taken harder (`amberAcross`),
  // the ball's own line up (`rim`). By eye and by I01's thirds; starting numbers.
  // The lead's D189 (amber, not red; the top up; a dark red edge line, not a white one): green kept more by the amber
  // (`amberAcross`), the light's bell taller (`glowReach`), the ball's own white line lower and thinner (`ballRim`, `ballRimThin`).
  // The first look's fault 67 ("thin outlined spikes", "hollow dark outlines, dark on dark"): the rays' bright lines up (`rim` 3 to 7). By eye; the rays are still lines round clear glass, which is left open.
  bodyShare: 0.63, skinShare: 0.12, skinTimes: 8, glow: 20.0, glowLow: 0.05, glowReach: 1.2, coreReach: 0.2, coreLeast: 0.03, climb: 2.6, blur: 0.2, glint: 40, glintPower: 2500, dome: 0.05, rim: 4.0, rayRimThin: 1.0,
  /** How far behind a ray its bent sight is landed, metres: short, so the sea just behind is seen through it, bent, and not the glitter far off (the lead's D127 item 1: clear glass, no fill). */
  rayReachM: 0.012, ballRim: 5.0, ballRimThin: 4,
  /**
   * The lead's D199 (the rays as clear glass, lit along one edge, a thin dark line on the other, no cream fill; the
   * ball's blue): `raySide`: the share by which a ray's bright lines fall on the edge away from the sun of light();
   * (the dark line on the far edge, `rayDark`, stood at 0 and is given back: the lead's yes of Dec 7, 2026, 11:44 AM MT); `ballMirror`: the sky's mirror on
   * the ball's face, times the glass's own (the ball's blue was the sky on its face, not the inner light's: MEASURED,
   * the amber's blue from 12 to 30 changed no third). With them `root` is 0 (no inner light led into the rays: it was
   * the cream fill) and `rayRimThin` over 1 (lines, not a flood).
   */
  // The lead's D211 (the picture wins over D199's words: a ray reads bright, a line on both edges and at the tip, its body
  // lighter than the sea behind; the ball a gold band with a darker red ring, not a deep red ball dark at the top): the
  // lines on both edges (`raySide`, no dark line), stronger and wider (`rim`, `rayRimThin`), a little of the inner light led
  // into the rays (`root`), the amber keeps more green (`amberAcross`), the light's bell taller and stronger (`glowReach`,
  // `glow`), coloured less on its climb (`climb`), less of the sky on the ball's face (`ballMirror`). Starting numbers by
  // eye at 4 times and by the disc's mean (the sky's measure of FRI: the picture's 216, 128, 47).
  // The lead's D233 (a glass ball, not a flat gold disc with a soft middle: a dark red rim ring, a hot band across its middle, a deeper orange below, a white arc at the upper left; the rays clear, the sea seen through them):
  // the light's level at the ball's middle (`glowLow`), falling above it (`glowReach`) and under it too (`glowUnder`: a band across the ball, a deeper orange below), a wide soft core (`coreReach`, `coreLeast`),
  // the skin deeper (`skinTimes`), the ball's own line up (`ballRim`, `ballRimThin`), the sky's mirror on it less (`ballMirror`), no inner light in the rays (`root` 0), their lines brighter and wider (`rim`, `rayRimThin`);
  // the icon stands higher off its plate (`ICON.gapShares`), so the downward ray is seen against the sea, not as a peg on the plate.
  raySide: 0.8, ballMirror: 0.08, glowUnder: 0.5,
  /**
   * The first look's fault 67 (the lead's order of Dec 5, 2026, 8:27 PM MT; both critics: "orange balls with thin outlined
   * spikes", "the rays are hollow dark outlines, dark on dark"; the approved's rays are broad and pale cream): the ball's ONE
   * inner light is led into the clear glass of the rays again (the glass's `fire.root`, ruling D91: no second lamp):
   * `rayLight` the share of that light the clear glass outside the body shows, `rayLightReach` the way out from the
   * ball it falls by e over, in the ball's radii. 0: clear rays, as before. MEASURED on Desktop, FRI, the left ray's body in L:
   * the approved 49 to 55 over a sea of 24; ours 54 to 56 over a sea of 10 (at 0.2 it stood at 63 to 67, over).
   */
  // The lead's order of Dec 5, 2026, 9:12 PM MT (the approved's rays are pale rose glass, not gold; a bright line on both edges and at the tip, the sea seen through
  // the middle): `rayPale` the share of the led light left uncoloured by the amber (the glass's `fire.rootPale`; 0: the amber's own gold, as before), `rayEdge` the share
  // of it gathered at a ray's edges and tip (`fire.rootEdge`; 0: even across the ray). MEASURED on Desktop, FRI's top ray, 8-bit, the ray's middle: the approved
  // (169, 140, 140), red over blue 1.20, edge over middle 1.39; main (53, 49, 68), 0.79, 3.45; ours (127, 111, 104), 1.22, 1.92.
  // The lead's seventh order, item 7 (the rays pale flat shapes like cut paper; the picture's are clear spikes with a bright outline and warm light at their roots): the led light stands nearer the ball and is the body's own colour
  // (`rayLightReach` 0.5 to 0.4, `rayLight` 0.14 to 0.2, `rayPale` 0.4 to 0.3; at 0.28, 0.3 and 0.15 the whole ray was a flat tan), so a ray is warm at its root and clear at its tip. By eye on Desktop, FRI; MEASURED in the report.
  // The lead's order eight, item 2 ("an even orange ball with a smooth shade and flat beige rays that read as paper; the picture's a glass ball with a bright amber core, darker orange toward its wall, and rays of clear glass with bright edges"): the paper was `blur` 1 (a ray kept no picture of the sea behind it) under the led light; `blur` 1 to 0.2, `rayLight` 0.2 to 0.03 (at 0 the rays were hollow outlines, at 0.1 beige again), `rayEdge` 0.15 to 0.5, `rim` 1.8 to 4; the core tighter and hotter (`coreReach` 0.34 to 0.2, `coreLeast` 0.07 to 0.03, `glow` 11 to 20). By eye on Desktop, FRI, at full size.
  rayLight: 0.03, rayLightReach: 0.4, rayPale: 0.3, rayEdge: 0.5,
  /** The fire off the ball's middle, as a soft star (the lead's seventh order, item 7; the glass's `fire.coreAt`, `fire.arms`, agreed with the world's builder): where the core stands, in shares of the ball's radius, and its arms: the count, the share by which its width rises and falls round it, the first arm's turn in radians. By eye on the approved Sunny icon: the fire right of the middle and a little under it, drawn out down to the right. */
  coreAt: [0.16, -0.1, 0], arms: { count: 2, share: 0.6, turn: 0.9 },
  /**
   * The icon's own swirl (the lead's order of Dec 7, 2026, 4:41 AM MT: the row's sun, "numbers through the seam"): the glass's `fire.swirl`, the world's seam, as the swirling suns of
   * `KIND_SUNS` take it, about their knot (`SWIRL_AT`, no star). An icon is small: a thread finer than about two drawn pixels fades to its mean there (the world's limit), so what reads is
   * the broad arms and the pale knot, the picture's gold middle. `amount` is in the fire's own light, and the icon's light is high (`glow` 20 where Sunny's is 0.14 with `amount` 16), so
   * it is small. By eye on rainbow's Now, FRI, at 4x on Desktop and iPhone, frame 600: 0.12 a pale gold middle with broad arms in an amber body; 0.5 a white middle with painted streaks.
   * A kind's sun that names no swirl of its own (Haze, the suns at a cloud's shoulder) keeps `coreAt` and `arms` above and takes none (`kindSunDress`).
   */
  swirl: { amount: 0.12, threads: [27, 65], white: 0.45, ridge: 4, tint: [1, 0.97, 0.85] },
} as const;

/**
 * The sun's image in the water (the lead's ruling of Dec 6, 2026, 1:59 PM MT: "the second dress of the sun's piece with the led light's numbers lowered, drawn in the mirror
 * pass alone"; the picture's images are short, narrow and broken, ours were wide soft columns of orange under FRI, SAT and SUN). Shares of SUN's own numbers, for the dress
 * the sun's piece wears in the mirror pass and nowhere else: the inner light's amount (`glow`), how far it falls off above the ball's middle (`glowReach`), the light led
 * into the rays (`rayLight`) and how far along them (`rayLightReach`). All 1: the one dress's numbers. The glass and glass-back passes are not touched.
 */
export const SUN_MIRROR = { glow: 0.2, glowReach: 0.2, rayLight: 0, rayLightReach: 0.5 };

/**
 * The kinds' suns at the sculpture's size (the lead's order of Dec 6, 2026, 2:54 PM MT, D300: "`sunny`: `sunny-rays`, `sunny-orb`, `sunny-core` retired in ONE gated head: a ball with fire in it
 * and a ring of glass rays, your built sun at the sculpture's size and place"; then the other kinds "as settings of the same body (tint, glow, size, place)"). The body is the family's one sun
 * (`sunMesh`, `dressOf`): one mesh, one dress, one draw, so a kind's rows are retired together: the FIRST row named is the one the drawer draws at (its box is the kind's whole sculpture), the
 * others are in that one draw and draw nothing of their own. What a kind sets:
 * - `widthShare`: the sun from ray tip to ray tip, as a share of the first row's box's width; `at`: its middle off the box's middle, in shares of that width.
 * - `fine`: how many times finer than the row's icon the rounds are cut (the icon's ball is 24 steps round: a 24-sided outline at this size).
 * - `tint`: times the amber's absorption across the body; `glow`: times the inner light; `bodyShare`: the amber body's radius as a share of the ball's (the icon's is `SUN.bodyShare`).
 * - `reachTimes`: the leaving ray's landing distance (`SUN.rayReachM`, fitted to an icon 5 cm wide) times this, so what is seen through the glass bends as the icon's does at its size.
 * - `shape`: the ball and the rays as shares of the whole width where they are not the icon's (the approved Sunny: a ball 0.47 of the width, the rays standing a little off it, slimmer at the foot).
 * - `look`: the icon's numbers a kind sets its own (`SUN`'s names): `rayLight` 0 (no inner light led into the clear glass: at this size it is a flat grey fill of the shell and the rays, MEASURED by eye
 *   on the first making), `skinTimes` (the body's edge ring), `rim`, `ballRim` (the bright lines), `blur` 0 (the sea and the sky are seen through the clear shell).
 * `sunny` (first making, by eye beside `references/approved/showcases` Sunny at the unit's fixed stills): a clear ball, a gold body 0.42 of it, clear rays with bright lines.
 */
/** What a kind's sun sets (see above). `tint`: one number, or one for each of red, green and blue. `fire`: the glass's own names of the inner light a kind sets its own (what is unsaid is the icon's). */
export type KindSun = {
  rows: readonly string[]; widthShare: number; at: readonly [number, number, number]; fine: number; tint: number | readonly [number, number, number]; glow: number; bodyShare: number; reachTimes: number;
  shape: { ballShare?: number; rayFromShare?: number; rayFootShare?: number; rayTipShare?: number; rayShoulder?: number; reach?: Readonly<Record<number, number>> };
  /** `rayRimThin`, `raySide`, `ballRimThin`: the icon's names (SUN, above), set here for one kind only; unsaid, the icon's. `bubbles`: the seed bubbles' size as a share of the icon's, and their fill and rim (the glass's own names); unsaid, the icon's. */
  look: { rayLight: number; skinTimes: number; rim: number; ballRim: number; blur: number; rimTint?: readonly [number, number, number]; glint?: { readonly gain: number; readonly tight: number }; rayRimThin?: number; raySide?: number; ballRimThin?: number; bubbles?: { readonly size: number; readonly fill: number; readonly rim: number } };
  /** `coreAt`, `arms`, `swirl`: the glass's own names (src/world/glass/dress.ts, `fire`): where the core stands in shares of the ball's radius, its star (count 0: round), and the swirl of threads about it (the world's seam, GLASS's FIRE_SWIRL). */
  fire?: { reach?: number; low?: number; under?: number; coreReach?: number; coreLeast?: number; climb?: number; dome?: number; mirror?: number; glint?: number; coreAt?: readonly [number, number, number]; rayLine?: { readonly amount: number; readonly thin: number }; arms?: { readonly count: number; readonly share: number; readonly turn: number }; swirl?: { readonly amount: number; readonly threads: readonly [number, number]; readonly white: number; readonly ridge: number; readonly tint?: readonly [number, number, number] }; /** The ball's wall (the glass's `fire.wall`). */ wall?: { readonly in: number; readonly rise: number; readonly topIn: number; readonly top: number; readonly tint: readonly [number, number, number] } };
};
// The lead's order of Dec 6, 2026, 7:56 PM MT (`sunny` the lowest unit: "a flat matte disc with thin hollow rays"; "the ball's share of the span (0.52 to 0.59) is yours"). MEASURED on approved Sunny (2816 px wide): the sun 1,015 px
// ray tip to ray tip, its ball 622 px across (0.61 of the span), a ray 191 px long from the ball's rim and 49 px across at its widest, which is a round shoulder just over its foot; its sides straight to a blunt point.
// So: the ball 0.235 to 0.295 of the span (0.59 across; under the shoulder suns' 0.3), a ray's foot at the ball's rim (`rayFromShare` 0.27 to 0.307), its radius 0.026 to 0.024, a blunter point (`rayTipShare` 0.1 to 0.22) and a round
// shoulder 0.8 of a foot radius high (`rayShoulder`, new: the icon's rays keep their flat foot). Tried by eye beside the picture, Desktop and close, frame 600 (8:07 to 8:20 PM MT): a shoulder 1.5 high with bowed sides read as
// drops or seeds; the foot at 0.027 with bowed sides as petals.
const SUN_SHAPE = { ballShare: 0.295, rayFromShare: 0.307, rayFootShare: 0.024, rayTipShare: 0.22, rayShoulder: 0.8 } as const;
// The lead's order of Dec 6, 2026, 3:46 PM MT (the rim and rays cold white where the picture's glass is warm gold): the white lines lower (`rim` 14 to 8, `ballRim` 20 to 10). The lines take the colour of light()'s sun,
// and the dress's `rimTint` (the glass's own option, in tree 34 since the hour ring's tube asked it) warms them: `look.rimTint`, found Dec 6, 2026, 4:18 PM MT. Before it the inner light led back into the clear glass (`rayLight` 0.01 to 0.04) was a muddy or tan fill of the shell with the lines still white (`out/looks/family/RECIPE.md`).
// `rimTint` [1, 0.5, 0.15] with the lines raised again to carry it (`rim` 8 to 12, `ballRim` 10 to 14): the ring and the rays' lines read warm cream, not gold; the shell's top glint and the rays' brightest streaks stay white (`rimTint` does not reach them; why is not found yet).
const SUN_LOOK = { rayLight: 0, skinTimes: 2, rim: 12, ballRim: 14, blur: 0, rimTint: [1, 0.5, 0.15] } as const;
/**
 * The kinds' thermometers (the lead's D300, Dec 6, 2026, 2:54 PM MT, item 3): one glass body (a bulb under a round-topped tube) with its liquid inside, where the stage puts the kind's
 * thermometer and as tall as its box. Two meshes of one shape (`bulbTubeMesh`), two draws: the liquid first, then the glass round it, less than whole (`opacity`) so the liquid shows through.
 *   bulbShare, tubeShare: the glass's two radii as shares of the box's width (the bulb stands a little out of the box, as the pictures' do).
 *   wallShare: the glass's wall as a share of the tube's radius: the liquid is the glass's shape drawn in by it.
 *   columnShare: the liquid's column as a share of the tube's inner radius.
 *   bulbLiquidShare: the liquid's bulb as a share of the glass's bulb (the pictures' bulbs are clear glass round a smaller ball of liquid).
 *   steps, rings: how fine the round is cut.
 *   glass: the glass's look (`rim`, `rimThin`, `blur`: the share of its read that keeps no image; `opacity`; `reachM`; `glint`: the sun's own point on the glass, which a straight tube draws out into a bar
 *     from its top to its bulb, so it is off (at the small glass's own 400 a white bar hid the liquid; at 40 a tan one).
 *   liquid: the liquid's look: `across`, what it takes of red, green and blue across the column; its white body lit by light() (`bright`, `cover`, `sun`, `fill`: the glass's milk), which the colour is taken from.
 *   frost (a kind's own): a thin white body cast in the glass itself (the glass's milk, `cover` how much of the read it takes, `noise` its grain): frosted glass.
 * A kind sets its row, its liquid's colour and what differs. The level is the stage's (`values.levelShare`: 0 the bulb's top, 1 the tube's top).
 */
export type KindThermometer = { row: string; across: readonly [number, number, number]; blur: number; rimTint?: readonly [number, number, number]; glass?: { rim?: number; rimThin?: number; opacity?: number }; frost?: { cover: number; bright: number; noise: number } };
export const THERMOMETER = {
  bulbShare: 0.85, tubeShare: 0.42, wallShare: 0.28, columnShare: 0.62, bulbLiquidShare: 0.62, steps: 48, rings: 12,
  glass: { rim: 4, rimThin: 6, opacity: 0.8, reachM: 0.06, glint: { gain: 0, tight: 60 } },
  liquid: { rim: 2, depthAcross: 6, bright: 12, cover: 0.97, sun: 0.35, fill: [0.3, 1.6, 0.1] as readonly [number, number, number] },
} as const;
export const KIND_THERMOMETERS: Record<'hot' | 'cold', KindThermometer> = {
  // Hot (MOTION 3.17): clear glass, red liquid about 70% of the way up. Its glass is SEEN (the lead's word of Dec 6, 2026, 5:48 PM MT): clear glass shows only by its bright outlines, so hot's are stronger than the frosted one's.
  // By eye beside the picture on Desktop at frame 600 (6:04 PM MT): at rim 4 thinned 6 the tube was not seen at all; at 16 thinned 3 a thin line; at 40 thinned 2 a white tube with a glow round it; at 40 thinned 1 a burned halo.
  hot: { row: 'hot-thermometer', across: [0.15, 4, 12], blur: 0, glass: { rim: 22, rimThin: 2.5 } },
  // Cold (MOTION 3.18): frosted glass, blue liquid low in it. The frost is thin: at `cover` 0.45 with `bright` 8 the glass was a white stick that hid the liquid.
  cold: { row: 'cold-thermometer', across: [6, 1.6, 0.1], blur: 0.7, frost: { cover: 0.1, bright: 3, noise: 0.8 } },
};
/** The sun behind a cloud's shoulder (`partly_cloudy`, `showers`): a larger ball, short rays, the gold body nearly filling it (their approved pictures). */
const SHOULDER_SHAPE = { ballShare: 0.3, rayFromShare: 0.325, rayFootShare: 0.035, rayTipShare: 0.15 } as const;
/** The swirling suns' knot (`sunny`, `hot`, `smoke`): where the core stands, in shares of the ball's radius; no star about it; and the seed bubbles as small plain dots (0.4 of the icon's size, filled, no rim). */
export const SWIRL_AT = [0.007, 0.027, 0] as const, NO_ARMS = { count: 0, share: 0, turn: 0 } as const, SWIRL_BUBBLES = { size: 0.4, fill: 1, rim: 0 } as const;
/** The shoulder sun's whole entry, written once: `partly_cloudy`'s own, and `showers`'s but for the row it claims (the lead's word of Dec 7, 2026, 9:49 AM MT: the entry stood twice). It stands here, right
 * above the table: one name more shifts every short name after it in the built text, and at the shape's side the same line MEASURED 32 B more. */
const SHOULDER_SUN = { rows: ['partly-cloudy-sun'], widthShare: 1.22, at: [0, 0, 0], fine: 4, tint: 1, glow: 2.5, bodyShare: 0.55, reachTimes: 3, shape: SHOULDER_SHAPE, look: SUN_LOOK } as const;
// The close views' width (the lead's ruling of Dec 8, 2026, 10:49 PM MT). MEASURED by the tools' builder on take 181's close views at frame 0 (a ray straight up): Sunny's sun 981 px
// wide and 1037 high where its picture's is 1052 by 1033, Hot's 1108 by 1164 for 1189 by 1137: narrow by 7 in 100, the height right. The cause is `SUN.reach`: of a kind's twelve
// rays the one straight up reaches 1 and the one straight down 0.97, the two side rays (the 4th and the 10th) 0.94 and 0.92, so the width stood at (0.94 + 0.92) / (1 + 0.97) of the
// height. A kind's own reach for those rays, by their numbers (0.11 of a reach is 56 px on both views); the row's, the ring's and the lists' suns keep the icon's list.
// No ray reaches past 1: ray tip to ray tip stays the width asked (tests/family-kind-sun.test.ts), so Hot's height comes down by its up and down rays, not its width up past the box.
// MEASURED with it by the tools' ruler (lab/tools/close/ruler.py, `solid`; Desktop, frame 0), the tree 89e6bd13 beside it: Sunny 981 by 1037 to 1049 by 1037, Hot 1108 by 1164 to 1187 by 1130.
const SUNNY_REACH = { 3: 1, 9: 0.99 } as const, HOT_REACH = { 0: 0.97, 3: 1, 6: 0.94, 9: 0.995 } as const;
export const KIND_SUNS = {
  // Sunny (the lead's order of Dec 6, 2026, 7:56 PM MT: a flat matte disc): at `glow` 2.5 with the icon's core the whole body stood at one pale gold. Now a deeper orange body (the amber takes more blue, `tint`), smaller in a clearer shell
  // (`bodyShare` 0.42 to 0.48 of a larger ball), a darker skin (`skinTimes` 2 to 4), and a hot core that falls to little at the body's edge (`coreReach` 0.25, `coreLeast` 0.015, `glow` 4): a ball with a hot middle, not a disc.
  // The rays' lines stronger with the sky's soft light in their bodies (`rim` 12 to 24, `blur` 0 to 0.4; the crystal's recipe): a ray reads as a body, not as an outline. Tried by eye beside the picture (8:07 to 8:20 PM MT): the
  // The sun of light() mirrored on the ball's top was a broad white cap (the small bodies' glint, gain 400 tight 60): tighter and stronger (`look.glint` 600, 300) it is a small bright arc, and the rays' lit streaks are thinner; at 1,500 and 1,200 a dot. The
  // glass's star (`arms`) at 3 or 5 arms was a propeller or a flower; `bodyShare` 0.6 at `glow` 1.2 a matte brown ball; `tint` [1, 1.6, 3] red brown, not gold.
  // THE SWIRL (the lead's orders of Dec 7, 2026, 3:14 to 4:06 AM MT; sheets 46 to 49, `out/looks/family/RECIPE.md`): the body is no longer a ball with a hot middle but a body of fine bright threads that turn into a small pale knot,
  // drawn by the world's seam (the glass's `fire.swirl`; its other numbers are GLASS's FIRE_SWIRL, the world's). So the even light is low (`glow` 4 to 0.14) and the swirl carries the body (`amount` 16, of the fire's own light); the amber
  // takes more blue (`tint` [1.2, 1.38, 6.5]: the picture's darks 213 131 72); the body is the picture's 0.65 of the ball's width (`bodyShare` 0.48 to 0.425, MEASURED 220 of 340 px on Desktop Now); the knot stands where the picture's
  // does (`coreAt` [0.007, 0.027, 0]: MEASURED 0.006 right of and 0.047 under the body's middle on the close view, picture 0.005 and 0.043; the icon's star of two arms is off, `arms.count` 0). `threads` 27 and 65: 3, 4 and 5 px wide on
  // the close view (picture 3, 4, 6). `white` 0.45 and `tint`: the threads are pale cream, not white (picture's brights 251 236 189). The seed bubbles are small plain dots (`look.bubbles`: at the icon's size, 0.05 of the radius with a
  // bright rim, they were rings as large as the knot).
  // THE RAYS AND THE SHELL (the lead's "solid rays and thick clear shell", 3:38 AM; yes at 4:06 AM as "a step, not the end"): the rays' lines wider and on both edges (`rayRimThin` 1 to 0.6, `raySide` 0.8 to 0.3, `rim` 24 to 16), the
  // ball's own line wider (`ballRim` 14 to 20, `ballRimThin` 4 to 2) and the sky's soft light in the clear glass (`blur` 0.4 to 0.9). MEASURED: the shell's wall 1.19 of the sky beside it (before 1.05; picture 1.41). `rayLight` 0.2 to
  // 0.4 was a flat grey milky ring: not kept.
  // The lead's ruling of Dec 7, 2026, 6:32 AM MT (look C; this one entry written by the builder of the world on the lead's word, the numbers the family's to move): on Sunny the ball's own line was a broad white glowing ring
  // (`ballRim` 20) where the picture's clear shell carries a warm bright band from 0.90 to 0.99 of the radius, thinning to the outer line alone over the top third (the family's measures of 5:42 AM MT). The glass's `fire.wall`:
  // the rise cut inside `in` of the radius over `rise`, over the top cut at `topIn` and led down to `top` of its amount, in `tint`; with it `ballRim` 20 to 5.
  // The lead's ruling of 7:16 AM MT, Dec 7, 2026, on the world's look (one fine bright line of the rays' own kind where the wall of 6:32 AM left a wide matte hoop): the wall narrower and nearer the edge (`in` 0.88 to 0.94, `rise` 0.03 to 0.015,
  // `topIn` 0.94 to 0.955, `top` 0.3 to 0.6, `tint` [1, 0.85, 0.8] to [1, 0.93, 0.88]) and the ball's own line strong and thin over it (`ballRim` 5 to 45, `ballRimThin` 2 to 10). MEASURED by the world: the line 8 to 11 px wide at half its height on
  // Desktop's close view (the band was 29 to 32 px).
  // The rays' middle line (the lead's order (a), his yes to the look r16 at 8:09 AM MT, Dec 7, 2026; the glass's `fire.rayLine`, its text agreed with the world at 8:11): a ray was an empty cone in a white outline where the picture's is clear glass with
  // fire down its middle. `rayLine` `amount` 24, `thin` 10 (tried by eye on the close view, frame 600: 3 to 24 and 6 to 30); with it the ray's outline thinner (`rayRimThin` 0.6 to 2), so the body clears to dark glass and the line is seen in it.
  // LAB CELL, row 622 (the lead's D1631 and D1647, Dec 14, 2026): `rayLine` amount 24, thin 10 to amount 6, thin 6, width and strength together. Cause, MEASURED on main 304ddf4d4 by knock-outs: at thin 10 the
  // line was thinner than a px near a ray's tip; an upright ray's line fell on one px column, went white-hot, the bloom took it and a glow swelled and dropped once in 6 frames on Desktop (rays' ring, px moving
  // over 24 levels a frame pair, F228 to F240: most 1,837 against a median of 786; with these 693 against 558; at the seam 1,108 against 636, with these 553 against 521). Tried in this cell and dropped: 7 and
  // 2.4, 8 and 4, 4 and 2.4 (filled cream cones), 8 and 10 (still stepped, 1.78 times the median). The look (a soft middle line where the picture's ray is clear glass with a warm rim) is not closed by this.
  sunny: { rows: ['sunny-rays', 'sunny-orb', 'sunny-core'], widthShare: 1, at: [0, 0, 0], fine: 4, tint: [1.2, 1.38, 6.5], glow: 0.14, bodyShare: 0.425, reachTimes: 3, shape: { ...SUN_SHAPE, reach: SUNNY_REACH }, look: { ...SUN_LOOK, rim: 16, ballRim: 45, blur: 0.9, skinTimes: 4, glint: { gain: 600, tight: 300 }, rayRimThin: 2, raySide: 0.3, ballRimThin: 10, bubbles: SWIRL_BUBBLES }, fire: { rayLine: { amount: 6, thin: 6 }, coreReach: 0.5, coreLeast: 0.1, coreAt: SWIRL_AT, arms: NO_ARMS, swirl: { amount: 16, threads: [27, 65], white: 0.45, ridge: 4, tint: [1, 0.97, 0.85] }, wall: { in: 0.94, rise: 0.015, topIn: 0.955, top: 0.6, tint: [1, 0.93, 0.88] } } },
  // Hot (kit/spec/MOTION.md 3.17: "a bright gold swirling core", "the 12 rays in glare"): Sunny's body, a tighter core, its body wider and a deeper orange (the amber takes more green and blue; a stronger light, `glow` 3 to 5, read as a white or salmon disc).
  // With the swirl (sheet 49; carried as a DIFFERENCE by the lead's word of 4:06 AM MT): Sunny's threads in yellow on a body that takes far more blue (`tint` [1.1, 1.2, 30]). MEASURED on the sheet: the body's darks keep 82 of blue
  // where the picture has 43, and the sun of light() is a white cap on its top.
  hot: { rows: ['hot-rays', 'hot-orb'], widthShare: 1, at: [0, 0, 0], fine: 4, tint: [1.1, 1.2, 30], glow: 0.12, bodyShare: 0.425, reachTimes: 3, shape: { ...SUN_SHAPE, reach: HOT_REACH }, look: { ...SUN_LOOK, glint: { gain: 600, tight: 300 }, bubbles: SWIRL_BUBBLES }, fire: { coreReach: 0.5, coreLeast: 0.1, coreAt: SWIRL_AT, arms: NO_ARMS, swirl: { amount: 30, threads: [24, 58], white: 0.3, ridge: 4, tint: [1, 0.85, 0.4] } } },
  // Smoke (3.14: "an ember-red swirling core"): the amber takes the green too, the light low: a dull coal. By eye beside the approved Smoke.
  // With the swirl (sheet 49; carried as a DIFFERENCE by the lead's word of 4:06 AM MT): a few dull red threads in a dark coal (`amount` 4, `glow` 0.013). MEASURED on the sheet: the body 121 28 0 to 167 53 14 where the picture has
  // 63 30 26 to 159 70 51 (no blue in mine, the darks too bright).
  // THE EMBER (the kinds' builder, Dec 12, 2026, 6:31 PM MT; the lead's row of 5:28 PM MT: "Smoke's coal still reads as a flat dull red disc beside the picture's dark ember with threads"). The even light was one red across a
  // small round body, so the threads stood on a red disc. Now the light sits low in the body and falls above it (`fire.low` 0.22, `fire.reach` 0.42: the glass's own names; the knot goes down with it), the even light is lower
  // (`glow` 0.013 to 0.01), the threads carry more of it (`swirl.amount` 4 to 12) and the body is the picture's share of its ball (`bodyShare` 0.42 to 0.48; picture about 0.72 of the ball's width): dark over, lit under, bright
  // threads in the lower half. By eye beside the approved Smoke on the close view, by day and at 10 PM, two tries. WRONG FIRST: the threads are a neat spiral about a bright knot where the picture's are torn flames with no
  // knot (the knot and the spiral's form are GLASS's FIRE_SWIRL, shared with Sunny and Hot); the dark over the top is brown, not near black; a pale line stands on the body's lower edge.
  smoke: { rows: ['smoke-rays', 'smoke-orb'], widthShare: 1, at: [0, 0, 0], fine: 4, tint: [3, 3.4, 2.4], glow: 0.01, bodyShare: 0.48, reachTimes: 3, shape: SUN_SHAPE, look: { ...SUN_LOOK, rim: 5, ballRim: 6, rimTint: [1, 0.35, 0.2], bubbles: SWIRL_BUBBLES }, fire: { low: 0.22, reach: 0.42, coreReach: 0.4, coreLeast: 0.03, coreAt: SWIRL_AT, arms: NO_ARMS, swirl: { amount: 12, threads: [24, 58], white: 0.4, ridge: 4, tint: [1, 0.55, 0.4] } } },
  // Haze (3.13: "a flat, dull peach disc with no swirl"): the amber keeps some blue (peach, not gold), an even low light with no core and no climb. By eye beside the approved Haze.
  haze: { rows: ['haze-rays', 'haze-orb'], widthShare: 1, at: [0, 0, 0], fine: 4, tint: [1, 3.6, 0.6], glow: 0.32, bodyShare: 0.42, reachTimes: 3, shape: SUN_SHAPE, look: { ...SUN_LOOK, skinTimes: 1, rim: 3, ballRim: 4, rimTint: [1, 0.85, 0.65] }, fire: { coreLeast: 1, climb: 0, reach: 8, under: 1 } },
  // `widthShare` 1.22: the sun is as wide as the stage's box is tall (the box is 0.46 of the sculpture wide, 0.6 of its height tall).
  partly_cloudy: SHOULDER_SUN,
  showers: { ...SHOULDER_SUN, rows: ['showers-sun'] },
} as const satisfies Record<string, KindSun>;

/**
 * A KIND'S SUN BY NIGHT (told by the small icons' and the kinds' builders, Dec 12, 2026, 8:42 AM MT; the lead's queue of Dec 11, 2026, 3:03 PM MT, item 2: what a live visitor sees). A live night with
 * showers is the kind `showers` (src/data/codes.ts: the night's icon I15, the same kind), so a visitor at night saw the amber sun behind the cloud under a sky of stars, and its gold on the sea. The sun
 * of such a kind is whole while the true sun is up (`wholeDeg`), gone by the end of civil twilight (`goneDeg`) and eased between, so the hours' hand never cuts it. `kinds`: the kinds live data hands by
 * night with a sun in them; every other kind's night has its own kind (`partly_cloudy_night`) or is an address a visitor types (kind=sunny with a night hour), and is as it was. No height told: whole.
 * HAZE AND SMOKE (told by the kinds' builder, Dec 12, 2026, 9:28 AM MT): src/data/codes.ts gives `haze` and `smoke` with no day test, so a hazy or a smoky night arrived as those kinds, and a visitor
 * at 11:30 PM saw an amber or a red sun burning under the stars with its road on the sea. There the sun IS the sculpture, so it does not leave (`gone` names the kinds whose sun does: it stands behind
 * a cloud that stays): its fire goes out with the true sun and its glass stands unlit, by the night's own light alone; the road on the sea goes with the fire (`kindSunDay`, read by the water's road
 * for every kind of `kinds`). `kindSunBody`: how much of the body is drawn.
 */
export const KIND_SUN_NIGHT = { kinds: ['showers', 'haze', 'smoke'] as readonly string[], gone: ['showers'] as readonly string[], bodyGoneDeg: { haze: -3, smoke: -3 } as Readonly<Record<string, number>>, wholeDeg: 0, goneDeg: -6, coal: { smoke: 0.6, haze: 0.05 } as Readonly<Record<string, number>> } as const;
export function kindSunDay(kind: string | null | undefined, sunDeg: unknown): number {
  if (typeof kind !== 'string' || !KIND_SUN_NIGHT.kinds.includes(kind) || typeof sunDeg !== 'number' || !Number.isFinite(sunDeg)) return 1;
  const t = Math.min(1, Math.max(0, (sunDeg - KIND_SUN_NIGHT.goneDeg) / (KIND_SUN_NIGHT.wholeDeg - KIND_SUN_NIGHT.goneDeg)));
  return t * t * (3 - 2 * t);
}
/**
 * The share of its fire a kind's sun keeps at a sun height (the kinds' builder, Dec 12, 2026, 3:15 PM MT; SEEN by the lead on Now under Smoke at 10 PM: an empty dark ring on a near black sky, a part
 * gone with nothing in its place, while the week row's icons stayed lit). `coal` names the kinds whose core does not go out with the true sun and the share it keeps by night: Smoke's core is an ember
 * in the smoke, not the sun, so it glows on as a dull coal; Haze's disc keeps a small share (SEEN Dec 12, 2026, 4:00 PM MT on Now under Haze at 10 PM: a black core in a ring on a black sky), a dull disc low in the haze. The road on the sea still goes with the true sun (`kindSunDay`): a coal lays no road. Every other kind: `kindSunDay` itself.
 */
export const kindSunFire = (kind: string | null | undefined, sunDeg: unknown): number => {
  const day = kindSunDay(kind, sunDeg), coal = typeof kind === 'string' ? KIND_SUN_NIGHT.coal[kind] ?? 0 : 0;
  return coal + (1 - coal) * day;
};
/**
 * THE BODY LEAVES UNDER HAZE AND SMOKE TOO (the lead's rulings D687 and D724, Dec 12, 2026, 6:46 and 7:23 PM MT; written by the kinds' builder on a lab branch): at night the sun's ball does not stand in
 * Haze's or Smoke's sky; the Moon stands in its seat when the place's moon is up (src/scenes/kind-moon.ts). `bodyGoneDeg`: the sun height by which such a kind's whole body is gone, whole at `wholeDeg`
 * and eased between: 0 to -3 degrees, and the Moon comes over -3 to -6, so two bodies never stand in one seat (the lab's row A, both over 0 to -6, showed the crescent inside the sun's ring).
 */
export const kindSunBody = (kind: string | null | undefined, sunDeg: unknown): number => {
  if (typeof kind !== 'string') return 1;
  if (KIND_SUN_NIGHT.gone.includes(kind)) return kindSunDay(kind, sunDeg);
  const gone = KIND_SUN_NIGHT.bodyGoneDeg[kind];
  if (gone === undefined || typeof sunDeg !== 'number' || !Number.isFinite(sunDeg)) return 1;
  const t = Math.min(1, Math.max(0, (sunDeg - gone) / (KIND_SUN_NIGHT.wholeDeg - gone)));
  return t * t * (3 - 2 * t);
};

// The small cloud: balls joined, as the large cloud is (src/world/glass/shape.ts builds it). Centre x, y, z and radius
// in shares of the cloud's width. MEASURED by eye on icons/platform I12 (the cloud 407 px wide at half size): a low
// lobe at the left (-0.36, -0.13, radius 0.14), the tall one (-0.09, 0.10, 0.21), a shoulder (0.22, 0.04, 0.14), a low
// lobe at the right (0.37, -0.14, 0.13), a flat foot at -0.30; three more fill the foot.
export const CLOUD = {
  lobes: [
    [-0.355, -0.13, 0, 0.145],
    [-0.09, 0.09, 0, 0.22],
    [0.2, 0.03, 0, 0.155],
    [0.365, -0.14, 0, 0.135],
    [0.0, -0.13, 0.02, 0.17],
    [-0.18, -0.14, 0.02, 0.16],
    [0.18, -0.15, 0.02, 0.15],
  ],
  /** The lobe builder works in the large cloud's metres (its seam width and steps are absolute), so the icon's cloud is built this wide and scaled down. */
  builtWidthM: 0.6,
  detail: { medium: 12, small: 4 },
  /** I05's back cloud, half behind the front one: cut less fine, so the two clouds stay inside a medium object's 6,000 triangles (METHOD line 244: at 12 they were 6,760). */
  backDetail: { medium: 8, small: 4 },
  /** MOTION 4.5, I05: the back cloud slides 0.015 m each way against the front one, once a loop: this share of I03's slide (0.02 m). */
  backSlide: 0.75,
  /**
   * I05's back cloud (the lead's fault of Dec 7, 2026, 11:44 AM MT: I17's dark cloud as the back body was a dark blot by day and a black hole by night, for it covers 0.97 of what is behind it and
   * returns light()'s light times 0.03): the white cloud's own vapour, returning this share of what the front cloud returns. A starting number, by eye.
   */
  backBright: 0.4,
  /** Vertices nearer than this, in built metres, are one vertex (the builder gives every triangle its own three). */
  weldM: 2e-5,
  /** The cloud's width as a share of the icon's span, alone and in front of a sun. */
  aloneShare: 1, beforeSunShare: 0.84,
  /** MOTION 4.5, I03: the cloud slides this far each way across the sun, as a share of the span (0.02 m on the 0.6 m sculpture). */
  slideShare: 0.02 / 0.6, slideCycles: 1,
  /** The thunder cloud (I17) at medium size: smoke-dark glass, by what its wall takes of the light that crosses it twice (a starting number; never paint). A solid body was tried and read as black balls (the still of the first shapes); the picture's dark inside is vapour, which is the vapour builder's. */
  smokeAcross: [1.0, 1.0, 0.9],
  // LAB (I17 sitting 9): the dark cloud's own form at the medium scale: how roundly its lobes join (the white cloud's is `smoothShare`, 0.09): at 0.05 the lobes meet in creases, as approved I17's do. Set by builds: the lab page's `form` did not reach the mesh (0 px moved).
  // (give back after sitting 59: `smokeForm` { smoothShare 0.05 } is the vessel's own `smooth` 0.05 now; the lab page's `form` never reached the mesh and is gone)
  /**
   * LAB (I17 sitting 9; the lead's D1837: "one thin white outline with a finer inner line round a soft dark blob" where approved I17 is "thick lobed clear glass with dark twisting smoke, glints and
   * beads"): the dark cloud at the medium scale as a thick clear vessel. Its wall is 1.4 times as wide (`tube.smokeWidthShare` 0.0512 to 0.0717) and is carried round the foot (`footShare`, the white
   * cloud's is 0.1), a faint pale band lies between its two lines (`bandShare`), its inner line is brighter so it shows at 10 PM (`tube.smokeAmount` 0.88 to 1.41) and joined more roundly
   * (`joinTimes`: at 1.5 the inner line met the outline in the left crease, at 2 it no longer followed the lobes, at 3 it was gone); a small tight glint of light()'s sun stands on each lobe's top (`glint`; at tight 30 they were three pale blobs)
   * and the dome's mirror image lies faintly on its face (`sheen`; at 4 the smoke was a busy mirror). `wisps`: the smoke's noise finer and deeper with a paler thin edge, so pale threads run through
   * it (noise 2.5 at 0.4 of the tile: a speckle with blue pixels). Tried and left: the swollen lit rim (`rimLit` 1: the top blown white), `thinWall` at sharp 1.4 (a second line round every lobe).
   * By eye on Desktop, MON at 1 PM and Now at 10 PM, F300, 30 lab stills. The beads are not drawn (grains are fenced).
   * Sitting 33 (the lead's D1973 term 2: "no blocks"): the smoke climbs (`wisps.flow` 'out' to 'up') and its wisps are less drawn out (`wisps.cut` scale 0.2 to 0.5). Going out from the middle both ways it stood as flat stacked bars, the same
   * left and right; climbing at 0.2 it was a curtain of upright streaks, going out at 0.5 or 1 a butterfly. Six lab cells a page, Desktop, F300. STILL WRONG: mottled patches, not two or three strands that trail right (the glass has no such way yet).
   * Sitting 32: the wall's line colour paler (`wall.rimTint` and `wall.rimFar.rgb` [1, 0.6, 0.35] to [1, 0.75, 0.55]): under the tornado at 5 PM the low sun made the lines a tan wire (brightest twentieth of the icon 192, 176, 159; now 192, 183, 172);
   * at the white cloud's own [1, 0.86, 0.7] the cream was gone at 1 PM. Six lab cells a page, Desktop, F300.
   */
  // Sitting 10 (my eye on sitting 9: "the wall is a pale even band between two white lines, not clear glass"; "the smoke is one dark mass with faint threads, not twisting wisps"): the wall is clear (`bandShare` 0.2 to 0:
  // the sky stands between the outline and the inner line; at 0.08 it was still milky) and the smoke stands in masses with clear gaps between them (`wisps.cut`: the glass's own `milk.wisp` on a vapour held
  // still, the whole of the cover cut between the noise's 0.35 and 0.65, as wide along as across; `tileTimes` 0.9 to 1.62: at 0.9 the gaps were a speckle, drawn out to 0.3 along they were upright streaks as a rain,
  // sideways they were level bands). By eye on Desktop, MON at 1 PM and Now at 10 PM, F300, 24 lab stills.
  // Sitting 12 (my eye on sitting 11: "the inner line stands far inside the outline, so the cloud reads as a cloud inside a cloud; the smoke fills all of it"): the wall's line stands near the outline
  // (`wallShare` 0.6 of the wall's width: at 0.45 the two lines ran into one and the night's second line was gone; at 1 the cloud inside a cloud), the smoke's masses are smaller in the middle with
  // clear glass round them (`smokeShare` 0.75: the line keeps the lobes it had, the glass's `tube.lobes`; at 0.65 with the line drawn in too the foot waved), and the line is brighter for 10 PM
  // (`lineTimes` 1.6). By eye on Desktop, MON at 1 PM and Now at 10 PM, F300, 27 lab stills.
  // Sitting 14 (the lead's eye on sitting 13: "None is near the approved thick clear lobed glass ... no stepped edge at 1 to 1"): the vessel's lit rim was one hard bright line a pixel wide at the outline
  // (`tube.smokeRim` 100 thinned by the power `smokeRimThin` 8), and the steps seen at 1 to 1 were that line's. `rim`, `rimThin`: the vessel's own, a broad soft band (4, thinned by 1.5) that reads as the
  // wall's thickness; `facingFloor`: the far side's share of it (0.4 to 0.3), so the band is graded round the body. Tried: 1.5 by 0.7 (milky), 2 by 1 (flat all round), 8 by 2.5 and 12 by 3.5 (a line again);
  // `rimLit` 0.5 and 1 (a white cap on the top head); `edgeRingPx` 1.5 and `edgeCoverPx` 2.5 (no change seen at 1 to 1). By eye, Desktop, MON at 1 PM and Now at 10 PM, F300.
  // Sitting 16 (the lead's eye on sitting 15: "a pale milky band round a soft dark blob ... for thick clear lobed glass with dark twisting smoke, beads and warm rim light"; under tornado at 5 PM "a bright
  // cream ring"): the wall is a clear band between two lines and no longer one pale band. `wallShare` 0.6 to 1 (the inner line stands further in; at 1.3 the hollow broke into rings), `lineWideTimes`
  // 0.6 (the inner line finer), `rim` 4 to 2.5 (the outer band dimmer, so the band between reads clear), `wall`: the vessel's own warm tint on both rims (the cloud's 1, 0.86, 0.7 read cream), and
  // `depthTimes` 3: the smoke three times as dense along the eye's line, a dark middle by day. Tried: a facing floor of 0.05 (the 10 PM wall all but gone), the inner line twice as strong (a hard white
  // line), a band share of 0.3 (the wall milky again). By eye, Desktop F300, the guests' build: MON at 1 PM, Now at 10 PM and the tornado page at 5 PM, 64 lab stills.
  // Sitting 17 (my eye on sitting 16: "both wall lines are hairlines a pixel or two wide; the inner one reads as line art"): the inner line broad and soft, `lineWideTimes` 0.6 to 1.5 and
  // `lineTimes` 1.6 to 1.12 (its light spread, not added). Tried with it: `rimLit` 0.3 and 0.5 (a white cap on the top head by day, the cream arc back at 5 PM), `sheen` 4, a band share of 0.12 (milky).
  // Sitting 18 (the lead's eye on sitting 15 and mine on 17: "a soft dark blob" that fills the hollow to the inner line, where the picture has dark smoke in the middle and clear glass round it):
  // the smoke's masses are smaller and drawn to the cloud's middle with the wall's line left where it stood (`smokeShare` 0.75 to 0.64, `smokeIn` 0.7: times `milk.smokeDrawIn`; the line's lobes
  // are undone by the same shares, the glass's `tube.lobes`). LAB cells K, L, M (Desktop, MON at 1 PM and Now at 10 PM, F300): with the line drawn in too it was a cloud inside a cloud; at 0.7 of
  // the size alone the masses stood apart as dots; with no inner line the body was a thin outline round a knot. `sheen` 2 to 0: the dome's mirror image lay on the smoke as pale threads.
  // `wisps.tileTimes` 1.62 to 1.13, `wisps.noise` 1.2 to 1.68 (cells N): the knot's edge torn finer, so it is not one even soft blob and at 10 PM its middle is not one black hole.
  // Sitting 19 (the lead's aim of 7:29 PM MT: "thick clear lobed glass with a graded warm rim light, no flat band, no stepped edge at 1 to 1, and a night wall dimmer than the Moon"; my eye on 18: "still two
  // lines with clear glass between, not one rolled rim with graded light"): the outline's light is stronger and falls off more slowly inward (`rim` 2.5 to 4, `rimThin` 1.5 to 1), the inner line stands
  // nearer the outline (`wallShare` 1 to 0.6), so the two read as one rolled rim, white at the outline and warm at its inner edge; the sides turned from the light keep half as much (`facingFloor` 0.3 to
  // 0.15), so the wall at 10 PM is no brighter than it was. LAB cells P, R (Desktop, MON at 1 PM and Now at 10 PM, F300), the cloud's box, brightest hundredth by day and at 10 PM: sitting 18 202 and
  // 110; this 222 and 114; without the lower floor 221 and 135. Tried and left: `rim` 5 with `rimThin` 0.75 (a white band by day, 154 at 10 PM), a glint of 600 at a tightness of 40 (nothing seen).
  // Sitting 20 (the lead's D1973, Dec 14, 2026, 11:55 PM MT: 19's rim "a broad white-cream rolled band like a porcelain tube, opaque"; "start from sitting 18's thinner double line, not from 19's tube"):
  // 19's four numbers are given back (`rim` 4 to 2.5, `rimThin` 1 to 1.5, `wallShare` 0.6 to 1, `facingFloor` 0.15 to 0.3).
  // Sitting 21 (D1973: "its light is graded, never a filled band"): the outline's light falls further on the side turned from the sun (`facingFloor` 0.3 to 0.12), so the line is bright over the crown and dim at the foot.
  // "the smoke as two or three twisting strands that trail right with soft edges, no blocks": the wisps drawn out sideways (`wisps.flow` out, the cut's last number 1.0 to 0.2, its ends 0.35, 0.65 to 0.3, 0.7), on a
  // smaller tile (`wisps.tileTimes` 1.13 to 0.565), the smoke seen through (`cover`: the vessel's own, 0.75 for `milk.smokeCover` 0.97). LAB cells U, W, X (Desktop F300): soft layers, no blocks, but they lie flat and
  // are the same left and right (the glass's `out` reads the noise from the middle both ways): NOT strands that trail right; asked of the world as a third way to draw the noise out. The storm's own light wider
  // (`STORM_GLOW.radius` 0.025 to 0.1 and 0.16) filled the wall lilac at 10 PM and left the knot dark: not taken. The knot's darkest hundredth at 10 PM 0.0 to 2.9 beside a sky of 29.3: still near black.
  // LAB (I17 sitting 22; D1973 term 5): AT ROW SIZE THE DARK CLOUD IS MAIN'S AGAIN. On iPhone at 10 PM the lab's cloud stood a black shape, darker than main's (its middle 1.0 against a sky of 18.8;
  // main 6.7), its outline dimmer: sittings 7 to 19 had moved numbers the row size shares (`milk.smokeSoftShare` 0.5 to 0.62, `smokeDrawIn` 0.6 to 0.66, `smokeThinBright` 3 to 1, the smoke's own line
  // numbers and a facing floor). Those stand as main's again and the vessel carries the difference in its own (`smokeShare` 0.64 to 0.7936, `smokeIn` 0.7 to 0.77: the same products at the medium scale);
  // `tube.smokeRim`, `smokeSmallRim` and `smokeRimThin` are gone (the vessel has its own line; the row size takes the cloud's).
  // LAB (I17 sitting 24): THE VESSEL'S NUMBERS ARE ITS OWN, no longer shares of the smoke cloud's (which only the row size reads now, as on main): `softShare` 0.3968 (was `smokeSoftShare` 0.5 times
  // `smokeShare` 0.7936), `drawIn` 0.462 (0.6 times 0.77), `amount` 1.5792 (`tube.smokeAmount` 1.41 times `lineTimes` 1.12), `wideShare` 0.048 (0.032 times 1.5), `depthAcross` 12 (4 times 3),
  // `wisps.tileShare` 0.19775 (0.35 times 0.565), `thinWall` (was `tube.smokeThinWall`). The same numbers by another road: no picture moves.
  // Sitting 35 (D1973 term 2: "the smoke as two or three twisting strands that trail right with soft edges, no blocks"; lab only): the world seat's third word of `milk.flow`, 'trail' (113124b72): the noise drawn
  // out along a line that leans right and down (`wisps.milk.trail`: the lean 0.35 rad, a wave half a tile across it, 2.5 turns a tile), `wisp`'s scale along the line 0.5 to 0.2 and the tile 1.6 times as large
  // (`tileShare` 0.19775 to 0.3164), so three broad strands stand in the cloud for the many patches. Cells U, V, W (Desktop F300, 19 cells): no lean and no wave gave straight slanted hatching; a level line (lean
  // -0.2 to 0.15) brush strokes; this cell the three curved strands. `wisps.milk` is handed to the glass as it stands (the names are the glass's own).
  // Sitting 56 (lab only, a give back): the bolt's running band takes the still bands' radius (`BOLT.edge.radius` 0.02; its own `runRadius` stood at the same 0.02 since sitting 50 and is out).
  // Give back 4 after sitting 59: the vessel's `softShare` 0.5 and `drawIn` 0.6 out: they were the smoke's own (`milk.smokeSoftShare`, `milk.smokeDrawIn`), which the cloud reads again. No pixel moves.
  // Give back after sitting 59: `joinTimes` 1.2 out, the vessel's `tube.joinShare` is 0.054 (the cloud's 0.045 times 1.2); STORM_GLOW's `under` 1 out, the piece says 1. No pixel moves.
  // Sitting 59 (lab only; at equal size approved's smoke rests on the cloud's foot, its middle about 0.62 of the cloud's height down, and the top lobe is clear; ours stood in the top lobe, about 0.45
  // down): `sink` 0.2: the mesh is told about a middle 0.2 of the cloud's width under the cloud's own, so the smoke, drawn in by `drawIn` 0.6, stands 0.08 of the width lower; the outline does not move.
  // Scratch builds sMA (0.125: 0.05 lower, half way) and sMB (0.2: this). The small icons' drawer places the same piece: it needs the piece's `up` taken off its y too (D1994: that seat's yes first).
  // Sitting 55 (lab only): the vessel fades into what is behind it over 4 px at its outline (`wall.edgeCoverPx`, the small bodies' 1.5 before), so the outer line steps less at 2 to 1: MEASURED 99.9th
  // percentile 1-px step by day 78.5 to 54.5, by night 53.8 to 44.3 (Desktop F300). At 7 px a dither line stood at a lobe's join (cell v2). Lab cell v1.
  // Sitting 54 (lab only, a give back): the vessel's own `thinWall` word out (it was { sharp 2, at 0.5, wide 0.12, share 0.4 }): nothing read it, the frames are the same to the pixel (Desktop F300,
  // week, Now, tornado). The lab hook's `thinWall` with share 0 (cell ga) does change the wall: that is the glass's own default thin wall going, another matter.
  // Sitting 53 (lab only): the smoke's holes shallower (`milk.noise` 1.68 to 1), so the masses join into one wide mass and the pale flecks at the night's flash go. Lab cell a2.
  // Sitting 52 (lab only; at equal size approved's smoke is a wide low mass about 0.7 of the cloud's width, ours a knot of about 0.4): the masses smaller and further out (`softShare` 0.62 to 0.5, `drawIn` 0.35 to
  // 0.6), so the smoke spreads across the three lobes with soft edges; the wall's line keeps its place (`centreTimes`, `radiusTimes`). Scratch build sJA; 0.45 and 0.8 (sJB) broke it into balls.
  // Sitting 42 (lab only): the smoke's masses bigger (`softShare` 0.516 to 0.62, the white cloud's own share), so the smoke fills the lobes to the wall's inner line. Scratch build sGC.
  // Sitting 41 (lab only): the smoke's masses stand further out toward the lobes (`drawIn` 0.554 to 0.7), so the smoke reaches both side lobes; at 0.554 it filled the middle lobe alone. Scratch build sGB.
  // Sitting 40 (lab only): the strands twice as wide (`tileShare` 0.3164 to 0.6328): at 0.3164 they stood as many fine hair lines; the lead's term is two or three strands with soft edges. LAB cell FB.
  // Sitting 34 (DECIDED BY ME, lab only): the vessel's own bend, `wall.ior` 1.15 for the kit's 1.52 (the glass's option, as the tornado's card has one). By the kit's bend the sea's wave lines stood as stepped hatched
  // rings in the wall at the lower lobes at 10 PM (a finer mesh left them: they are the bend, not the mesh); at 1.3 they ease, at 1.15 they are gone. `sheen` 0 now rides in `wall` too (the same dress, no pixel moved).
  // Sitting 36 (lab only; the eye on sitting 35: "the strands pale, not dark as approved"): `cover` 0.75 to 0.88, the strands hide more of what is behind. LAB cells ZA to ZK (Desktop F300): the strands' darkest
  // hundredth by day 47.5 to 31.1 beside a sky of 114.8, by night (10 PM) 20.5 to 8.8 beside 36.8, so about a quarter of the sky both times; at 0.97 the night's knot read 1.0, black (D1973 term 4).
  // Sitting 37 (lab only): the vessel's smoke takes its own light, `wisps.milk.bright` 0.01 for the cloud's `milk.smokeBright` 0.03 (the row size keeps 0.03). LAB cells AA to AE (Desktop F300): the strands'
  // darkest hundredth by day 31.1 to 24.6 beside a sky of 114.8 (0.21 of it), by night 8.8 to 8.3 beside 36.8 (0.23): the same share of the sky by day and by night. `noise` and `thinBright` moved into
  // `wisps.milk` with it (the dress's own words, laid over the cloud's last), no pixel moved by that.
  // Sitting 38 (lab only; approved's smoke is one wide mass that reaches both side lobes, ours stood in the middle lobe alone): the masses 1.3 times as big and 1.2 times as far out (`softShare` 0.3968 to
  // 0.516, `drawIn` 0.462 to 0.554; the tube's lobes are the mesh's still), and half as dense (`depthAcross` 12 to 6) so the night's knot holds: MEASURED on Desktop F300, the strands' darkest hundredth
  // by day 25.0 to 25.8, by night 6.8 to 6.5 (at the full density the night read 3.9). The lab's hooks `milk.lobesR` and `milk.lobesIn` move the tube's lobes too, so this was tried on a scratch build.
  // Sitting 39 (lab only, bytes; no pixel moved): the same numbers grouped as the piece takes them, so the family's cloud lays each group over the cloud's own instead of asking `vessel ?` word by word:
  // `own` (the piece's rim, thin wall and glint), `tube` (over `CLOUD.tube`), `wall` (over `CLOUD.wall`, with the facing floor as the glass's `rimFacing`), `milk` (over the smoke's, with its density and cover).
  // Sitting 45 (lab only): the strands are gone. With the smoke drawn to the middle (sitting 44) the drawn-out noise read as an upright smudge; left whole and climbing (`flow` `up`,
  // the word main has) it is one dark billowing mass with clear glass round it, as approved I17's. The world seat's `trail` word and `wisp` are no longer asked by this vessel.
  // Sitting 49 (lab only): the smoke by the hour, `milk.night` 0.25 for `milk.bright` 0.01 from the horizon down to `NIGHT_RIM.fullDeg` under it. MEASURED on the icons plate at 11 PM (Desktop, the darkest
  // hundredth): I33 0.7 to 7.0, I17 2.6 to 10.0, I19 3.7 to 11.3, the sea beside 17; at 0.5 and 1 black specks stand in the mass. By day nothing moves.
  // Sitting 51 (lab only): the wall's two lines closer, `tube.smokeWidthShare` 0.0717 to 0.053775 (three quarters): approved's wall is a thin tube, its two lines about a twentieth of the cloud's width apart.
  // Lab cells n1 to n4 (Desktop F300): at 0.55 the two lines are one band, at 0.4 one thin line. The head is cell n1.
  vessel: { own: { rim: 2.5, rimThin: 1.5, glint: { gain: 1200, tight: 600 } }, tube: { amount: 1.5792, wideShare: 0.048, bandShare: 0, footShare: 0.7, joinShare: 0.054 }, wall: { rimTint: [1, 0.75, 0.55] as readonly [number, number, number], rimFar: { rgb: [1, 0.75, 0.55] as readonly [number, number, number], share: 1 }, sheen: 0, ior: 1.15, rimFacing: { share: 1, floor: 0.12 }, edgeCoverPx: 4 }, sink: 0.2, smooth: 0.05, tileShare: 0.6328, milk: { depthAcross: 6, cover: 0.93, noise: 1, thinBright: 2, bright: 0.01, night: 0.25 } },
  /**
   * The cloud's vapour (METHOD part 11: clouds by the formula of part 2, no march; the lead's rulings of 3:48 and 4:29
   * AM, Dec 5). The cloud is a solid of clear glass with vapour inside: one soft mass at each lobe's middle, summed
   * along the eye's straight ray by formula, so there is no seam between one and the next.
   * - `rimShare`: the clear rim, a share of the cloud's width (the picture's is about an eighth: icons/platform I12,
   *   MEASURED 80 to 100 px of 818); a mass's soft radius is `softShare` of its lobe's radius less that rim, and no
   *   less than `leastShare` of the width (the outer lobes are little wider than the rim).
   * - `drawIn`: the masses stand this share of the way from the cloud's middle to their lobes' middles, so the rim
   *   stays clear all round.
   * - `depthAcross`: how many times the light is taken to 1/e across the widest mass's middle.
   * - `cover`, `smokeCover`: the most the vapour covers of what is behind it (the far wall and the sky show through
   *   at about a third), the white cloud's and the thunder cloud's.
   * - `tileShare`, `noise`: the one noise read's tile as a share of the cloud's width and how deep it eats.
   * - `bright`, `smokeBright`: times the light, the white cloud's and the thunder cloud's; `sun`: the share of the sun
   *   of light() on the side that looks to it (grey with rose, never cream). Starting numbers, set by eye and by the
   *   means of icons/platform I12 and I17.
   * - `fill`: the vapour's own shares of light()'s zenith, horizon and sea light (the lead's D145: the cloud over
   *   its sea by channel, the picture's 1.65, 1.81, 1.51; under the large cloud's fill, which is nearly all the blue
   *   zenith, it stood at 1.24, 1.65, 2.02, MEASURED). The horizon's light alone is the near-neutral one.
   * - `near`: the share the white mass takes of light()'s nearby lights (the suns' balls, each the inner light through
   *   the amber, falling by the square of the way from the ball): the warm side of the cloud before the sun, and of
   *   that cloud alone: a neighbour's sun on the rain cloud warmed its lower right, away from the picture (MEASURED).
   *   A starting number, by the Desktop row (D199 item 5).
   *   (The stand-in before it, a share of light()'s sun of the cloud's own with an even term, went out on Dec 7, 2026.)
   * - `smokeSoftShare`, `smokeDrawIn`, `smokeDepthAcross`: the thunder cloud's smoke sits in the middle and leaves
   *   clear glass round it (icons/platform I17).
   * - `thinBright`, `smokeThinBright`: the vapour is lit from outside, so it is palest where it is thin and shaded
   *   through its thick middle (the lead's D157: pale, uneven, half clear; not one grey). `smokeSun`, `smokeFill`:
   *   the thunder cloud's own light, so its thin edge is grey glass and its middle is near black.
   * - `rimSoft`: the vapour comes in over this share of a lobe's radius from the tube's inner line, so the mass
   *   has a soft edge inside the clear rim and no hard cut (the small bodies' glass: `uMilkFill.w`).
   * - `facet`: the share by which the mass is shaded on the side turned from the sun of light() (the glass's
   *   `milk.facet`, asked by the small icons' builder). Tried at 0.6 here and left at 0: at this light it darkened
   *   the whole mass evenly (MEASURED, TODAY's mean from 145, 128, 138 to 104, 88, 98) and shaped nothing.
   * The lead's D165 (the rim a broad clear band with thin lines, the mass opaque enough to be the palest thing in
   * the row): `cover` 0.9, the masses to 0.9 of their lobes and 0.92 of the way out, the fill refitted to the
   * picture's ABSOLUTE means (approved Desktop 01) while the sea is not the picture's; MEASURED in the report.
   * - `billow`: the lead's D178 (form before fit: a soft billowed vapour, not a flat card): the masses' near face is
   *   lit by its own normal, its slope times this, so each lobe is a round billow with a crease where two meet.
   * - `shade`: the body's own shade, how many times the sun of light() is taken to 1/e on the side of the body away
   *   from it, across the sight; the sky's fill stays there, so the far side is blue grey (no light of the family's own).
   *   With them the sun's share is up and the fill down, by eye for form; the means are NOT fitted here (D178: the
   *   one refit comes on the sixteenth join's tree).
   * The lead's D189 (the refit, colour first, on the sixteenth join's tree): the fill is the horizon's light of light()
   * with a little of the zenith's and the sea's, the sun's share small beside it (silver cream, not tan); the body's
   * own shade now takes the horizon's fill with the sun and falls by the square of the way across, so the lit side
   * keeps its light and the far side goes to the zenith's and the sea's blue grey; a billowed mass takes the sun by the
   * side it comes in on across the sight, so the same cloud is the same brightness wherever it stands in the row.
   * Fitted to the picture's ABSOLUTE means (approved Desktop 01); MEASURED in the report. `smokeBright`, `smokeSun`,
   * `smokeFill`: the thunder cloud's, refitted the same way.
   * The vapour fills the hollow only: the glass holds it inside the tube's inner line (see `tube`).
   */
  // The lead's D233 item 4 (no bands, nearer the picture's pink cream by what light() gives): the mass takes more of light()'s sun (`sun`), the nearby sun's ball from four sides (`near`),
  // is brighter (`bright`) and its lobes are flatter billows (`billow`), so the lobes no longer stand apart as bands.
  // The first look's fault 67 ("beige putty", "a blurred matte cream puff"): with the rim lit the mass need not carry the cloud's light alone, so it is less bright and takes less of the sun (`bright` 4.6 to 4.1, `sun` 0.55 to 0.35; MEASURED on Desktop, TODAY, the mass's middle in L: the approved 54.0, ours 50.6): grey lilac, nearer the approved's inside (about 131, 120, 132 to 145, 131, 139 on Desktop 01, TODAY). By eye.
  // The lead's note of Dec 6, 2026, 12:08 PM MT, item 3 (I19, and I17's is the same body: "The smoke fills the whole outline evenly. The picture holds a dark core in the middle with clear glass
  // round it, so the cloud reads as a vessel"). Four rounds on Desktop at 1.3x beside the approved I19 and I17: the masses drawn further in and smaller (`smokeDrawIn` 0.7 to 0.6, `smokeSoftShare`
  // 0.62 to 0.5; at 0.4 and 0.32 the core was a small knot), denser (`smokeCover` 0.9 to 0.97) and darker with less pale on its thin edge (`smokeBright` 0.118 to 0.03, `smokeThinBright` 9 to 3:
  // with the old two the core was a grey fog on the whole glass). `smokeBillow` 0.5 was tried and showed nothing. What it is not yet: the picture's black twisting wisps; ours is one soft dark knot.
  milk: { rimShare: 0.0, softShare: 0.62, leastShare: 0.12, drawIn: 0.78, smokeSoftShare: 0.5, smokeDrawIn: 0.6, depthAcross: 1.3, smokeDepthAcross: 4, cover: 0.55, smokeCover: 0.97, tileShare: 0.35, noise: 0.8, bright: 11.0, smokeBright: 0.03, sun: 0.35, fill: [0.3, 1.6, 0.1], near: 0.06, thinBright: 0.3, rimSoft: 0.12, facet: 0, billow: 0.35, shade: 5.0, smokeBillow: 0, smokeThinBright: 3, smokeSun: 0.15, smokeFill: [1.0, 1.6, 0.1] },
  /** How round the join between two lobes is, a share of the cloud's width: the picture's cloud is one outline with no seam between lobes (icons/platform I12). */
  smoothShare: 0.09,
  /** The clear rim's bright lines, times the glass's own, and the power that thins them to lines at the outline. */
  // The lead's order of Dec 5, 2026, 9:12 PM MT (the rim from an even lavender band to glass: a thin bright line on the outer edge, clearer inside it): the outline's line up (`rim` 35 to 90) and the band
  // between the two lines down (`tube.bandShare` 1 to 0.3; back to 1 in the 9:43 PM order, see below), never to the dark gap (at 0 the band was the dark sea again). MEASURED on Desktop, TODAY, in L: see the report.
  // The 9:43 PM order, (b) (one glass body: no band of a second colour between the mass and the outer line, the rim brighter than the middle): the band is back to the whole of the line (`tube.bandShare` 0.3 to 1),
  // the line is narrower and stronger (`tube.widthShare` 0.056 to 0.03, `tube.amount` 0.25 to 0.4) and the mass's edge is soft into the wall (`milk.rimSoft` 0.36 to 0.12: this closed the dip, not the band).
  // MEASURED across the left rim on Desktop, TODAY, in L: see the report. The glints upper left are not made.
  // The lead's order of Dec 5, 2026, 10:18 PM MT, item 1 (the cloud as clear glass: the sea and sky through its thin parts, the outline one thin bright line, no halo outside it): the mass covers less and is thinner and smaller in its lobes (`milk.cover` 0.9 to 0.55,
  // `milk.depthAcross` 2.2 to 1.3, `milk.softShare` 0.95 to 0.82, `milk.smokeCover` 0.98 to 0.9) and brighter for what is left (`milk.bright` 4.1 to 7.0); the band under the line down and the line thinner (`tube.bandShare` 1 to 0.45,
  // `tube.widthShare` 0.03 to 0.022); `rimThin` 9 back to 10 (at 9 a faint halo stood outside the outline upper left). The glints are NOT made: the small solid glass has no setting for one and a glass line is agreed before a push.
  // The lead's ruling of Dec 8, 2026, 2:58 PM MT (sheet 73, cell U4, by the tools' ruler on Desktop at frame 600; the picture's wall is 10 | 10 px on TODAY and TUE, the tree's was 6 | 9 and 6 | 7,
  // U4's 10 | 12 and 10 | 10): the outline's own line lower and broader (`rim` 90 to 50, `rimThin` 10 to 4) and the glint all but out (`glint` 120, 60 to 10, 8), so the wall is the tube's band and not a white wire.
  // STILL NOT THE PICTURE'S: a drawn double line, not glass; matte, no gloss; the right wall our dimmest (150 137 126 for the picture's 220 200 191; `tube.sunShare` at 2.5 and 5 burnt the left and did not move it).
  rim: 50, rimThin: 4,
  /** The cloud's own glint at the medium scale (the lead's seventh order, item 5: a white haze stood past the left outline of TODAY's and MON's clouds on Desktop and iPad; iPhone's was mended by `SMALL_GLASS.glintSmall`): the sun of light() mirrored on the cloud's outer face fed the bloom past the outline, so the cloud takes the small scale's gain. MEASURED in the report. */
  glint: { gain: 10, tight: 8 },
  /** The clear rim as a tube (icons/platform I12: an outer bright line, a dark gap, an inner line about 40 px of 818 in): the inner line's place and width as shares of a lobe's radius, and its amount in the rim's own measure; `bandShare`: the share of that line the band between the two lines keeps, so the tube reads as one bright rim at the row's size (the lead's D145). Starting numbers, by eye.
   * The lead's D178 (the rim as pale glass at the picture's widths, no empty ring lobe): `widthShare` is the rim's one
   * width as a share of the cloud's width (I12: 0.054 left, 0.068 right, 0.059 top, 0.024 foot), so the hollow is every
   * lobe drawn in by it and not each lobe's own ring; `footShare` its share on faces that look down, `sideLean` how
   * much wider it is at the right than the left, `joinShare` how round the hollow's join between two lobes is. */
  // The lead's D199 (no double line; the mass soft at its edge, a clear margin round it): the tube's inner line nearly out (`amount` 0.35 to 0.05), the mass in over more of the radius (`milk.rimSoft` 0.25 to 0.36).
  // The first look's fault 67 (the lead's order of Dec 5, 2026, 8:27 PM MT; both critics at the pairs' size: "beige putty in a dark outline", MON "a dark smudge"): with the inner line nearly out and the band
  // at 0.03 of it the clear rim showed only the dark sea, a near-black band round the mass. The rim is lit as one band now: the band keeps the whole of the line (`bandShare` 1) and the line is a rim's light,
  // not a second line (`amount` 0.05 to 0.25), so it falls off inward under the mass with no line of its own. Light() alone: the sun's lines and a third of the sky's, as the glass's tube has them. By eye at the pairs' size on three layouts.
  // The lead's order of Dec 5, 2026, 10:52 PM MT, item 5 (iPhone's clouds take the same fine line as on Desktop): at 48 CSS px and under the line is two px wide and the light grade reads no picture behind it, so the line was lost;
  // the small scale has its own amount and width (`smallAmount`, `smallWidthShare`). By eye on iPhone's row at full size.
  // The lead's order eight, item 3 ("an outline with a faint grey mist and no body; the picture's a glass body with lit white heads inside"): the rim wider and brighter (`widthShare` 0.022 to 0.032, `amount` 0.4 to 0.6; at 0.045 and 0.8 it was a flat lavender band), the mass covers more and is brighter (`milk.cover` 0.36 to 0.55, `milk.bright` 8 to 11; at 0.7 and 14 iPhone's clouds were white putty). By eye on Desktop and iPhone at full size.
  // U4 (the ruling above): the wall as wide on the left as on the right (`widthShare` 0.032 to 0.045, `sideLean` 0.3 to 0), thin under the foot (`footShare` 0.6 to 0.1), its line stronger and broader
  // with little left between the two lines (`amount` 0.6 to 1.5, `wideShare` 0.02 to 0.04, `bandShare` 0.45 to 0.1). The small scale's two are not moved.
  // `smokeWidthShare` (the ruling's term 1): the storm's dark cloud keeps the width its wall had (the picture's MON is 5 | 6 px, U4 drew it 12 | 10); the cream and the rest are the white cloud's.
  // LAB (I17 sitting 7): the dark cloud's wall 0.032 to 0.0512 of its width, its inner line 1.5 to 1.26 (`smokeAmount`), its bright lines 12 to 24 (`smokeRim`) and thinned by 8 for 4 (`smokeRimThin`): a thick clear wall with one fine line inside.
  // LAB (I17 sitting 8, D1751 item 3, "the line inside it is still a hard white line by day, where the picture has fine dark and light lines"; "the cloud's outline at 10 PM is dim"): the dark cloud's inner line weaker and
  // finer (`smokeAmount` 1.26 to 0.88, `smokeWideShare` 0.032 for the white cloud's 0.04), a second fine line as a wall's inner face (`smokeThinWall`, the glass's `thinWall`, which thins the outline's line too), and the
  // bright lines 24 to 100 so the thinned outline still shows at night (`smokeRim`; the small scale keeps 24, `smokeSmallRim`, and takes no second line). By eye on Desktop, MON at 1 PM and Now at 10 PM, F300.
  tube: { inShare: 0.3, amount: 1.5, smallAmount: 0.9, wideShare: 0.04, bandShare: 0.1, widthShare: 0.045, smokeWidthShare: 0.053775, smallWidthShare: 0.04, footShare: 0.1, sideLean: 0, joinShare: 0.045 },
  /** The wall's colour (U4): the picture's cream by the three settings the glass already has. `rimTint`: the bright lines' colour; `rimFacing`: the share of the rim that follows the
   * face's turn and its floor; `rimFar`: the far wall in the same cream, whole. Named as the glass names them: the dress takes the row as it is. The cloud's alone: the glass's own, and the big cloud's, are not moved. */
  wall: { rimTint: [1, 0.86, 0.7], rimFacing: { share: 0.4, floor: 0.6 }, rimFar: { rgb: [1, 0.86, 0.7], share: 1 } },
} as const;

// The drops of I12. MEASURED by eye on icons/platform I12 (cloud 407 px wide at half size): three hang under the
// foot at -0.235, -0.02 and +0.195 of the cloud's width, 87, 132 and 80 px long, each a thin neck with a round head
// about 16 px in radius.
export const DROPS = {
  /**
   * MOTION 4.5, I12: three lanes, the centre lane lets go first. Each lane: x as a share of the span, how much of a
   * cycle after the centre lane it lets go, its length as a share of the longest and its head's girth as a share of
   * the widest. MEASURED on icons/platform I12 (the cloud 818 px wide): the drops stand at -0.24, -0.026 and +0.19 of
   * the width from its middle, hang 0.20, 0.33 and 0.196 of it under the cloud's foot, and are 0.076, 0.095 and 0.080
   * of it across at their heads; the neck is 0.022 across at its narrowest, about seven tenths of the way up.
   */
  lanes: [{ x: -0.026, start: 0, reach: 1, head: 1 }, { x: -0.24, start: 0.1, reach: 0.66, head: 0.8 }, { x: 0.19, start: 0.2, reach: 0.65, head: 0.84 }],
  /** Shares of the span: the longest drop's height, the round head's radius, the neck's radius, and how far a hanging drop's top stands inside the cloud's foot. */
  // The first look's fault 67 ("the drops thin dark spikes", "two thin dark teardrops with long stems"; the approved has short clear glass drops): shorter and rounder (`heightShare` 0.38 to 0.3, `headShare` 0.0475 to 0.065, `neckShare` 0.011 to 0.014).
  // MEASURED on approved Desktop 01, TODAY: the longest drop about 0.28 of the cloud's width, ours stood at 0.43. By eye at the pairs' size.
  heightShare: 0.3, headShare: 0.065, neckShare: 0.014, intoCloudShare: 0.05,
  /** A hanging drop's shape: how far over its widest the head's ball runs before it draws up (radians), where the neck is narrowest as a share of the height, the power of the draw, how many times the neck's width the join with the cloud is, and the draw's steps. */
  headLean: 0.35, neckAtShare: 0.72, drawPower: 1.6, joinTimes: 2.6, drawSteps: 5,
  /** At small size a drop is a plain tear: its widest radius as a share of its height. */
  radiusShare: 0.24,
  /**
   * Cycles a loop, and the shares of a cycle a drop swells under the cloud, hangs there whole, and falls; the rest it
   * lies on the plate and sinks into the bead of water there. The three let go one after the other and then all three
   * hang, as icons/platform I12 shows them, for three tenths of every cycle.
   */
  cycles: 2, swellShare: 0.2, holdShare: 0.5, fallShare: 0.2,
  /** A drop is clear glass that keeps half of what it reads as soft light, with brighter edges (times the glass's own lines). */
  // The first look's fault 67 ("the drops thin dark spikes"): their bright lines up, 3 to 9. By eye; their shape is not changed here.
  blur: 0.4, rim: 9,
  // Group 2's drops (`RAINS`), the one sitting of Dec 7, 2026 (the lead's 4:38 PM MT, 3: "the bead as a lens (upper half dark, lower half bright, a bright line round it), not its size"), by numbers that stand
  // in the glass alone, eleven trials at the row's own pixels by day, dusk and night: the bead wears the dark cloud's tint (`smoke`) across `across` of the span, so it has a body where it was a hollow ring
  // (0.2 and over: nothing seen; 0.01: black; 0.04 with the line as it was: a black bead by night); its line wider (`rimThin` 0.5; 0.25 fills the bead white and it glows) and a little less (`rim` 7).
  // `beadInto`: how far a round bead's top stands inside the cloud's foot (I12's hanging drop keeps `intoCloudShare`): 0, the upper three hang from the foot as the picture has them.
  // STILL NOT THE PICTURE'S, by eye: a dark bead with a line and one glint; the picture's is a lens, its upper half dark and its lower half bright with the sea's image upside down in it. That is more than
  // numbers (the glass lands a solid's leaving ray by one reach, it does not turn the picture over inside a ball): a round after the gate.
  rain: { rim: 7, rimThin: 0.5, across: 0.05 }, beadInto: 0,
  steps: { medium: 12, small: 8 }, rings: { medium: 8, small: 5 },
} as const;

/**
 * The showers' bursts (kit/spec/MOTION.md 4.4, events: "`burst` | 2 per schedule | 1 bar | Showers only. Between bursts one lane rains. In a burst all lanes rain."; 4.5: I14 and I15, "`drops`, 3 lanes, in bursts";
 * M5: the schedule repeats every 8 bars). A FIRST FORM (Brandon's order of Dec 11, 2026): the icon's own timetable, the same for every showers icon of a screen, not yet the runtime's seeded one
 * (src/motion/events.ts): a burst starts at each of `at` (bars into the schedule) and lasts `bars`; a drop of the other lanes is let go only inside one and then lives its whole cycle, so none appears or
 * goes in mid-fall. The first lane rains always. `at`: starting numbers; 2 and 6 so the frame every still is read at (frame 600, bar 2.5) shows the three drops of the approved I14 and I15.
 * Reduced motion (MOTION 3.4: "no `burst`; steady rain"): all lanes rain, as before.
 */
export const BURSTS = { codes: ['I14', 'I15'] as readonly string[], everyBars: 8, at: [2, 6] as readonly number[], bars: 1 } as const;
/**
 * A KIND SUN'S BREATH (kit/spec/MOTION.md 3.1, Ambient of Sunny: "the core's glow breathes ±4%, 1 cycle per loop"; 3.17, Supporting of Hot: "the glare breathes ±6%"): the share either way of the level
 * told to the kind's fire (the glass's `fireLight`), one cycle a loop, so the loop's end meets its start; no dress made by it, none under reduced motion. Until Dec 12, 2026 Sunny's alone was drawn and
 * Hot's glare stood still. Hot's glare is read as the light of its fire, the core's and what runs out along the rays (the kit names no cycle for it: one a loop, as Sunny's). A kind not named: none.
 */
export const KIND_BREATH: Readonly<Record<string, number>> = { sunny: SUN.breath, hot: 0.06 };
/**
 * A KIND SUN'S FLARE (kit/spec/MOTION.md, Events of Sunny: "`flare`, the rays brighten in turn round the orb over 2 beats and fade over 2 beats"; of Haze: "the peach disc clears and brightens 15% over 1
 * beat, holds 1 beat and dulls again over 2 beats"; of Hot: "`flare`, the glare swells 15% over 2 beats and eases over 2 beats"; the film's cue `closeups:sunny`, bar 34.1: "The sun flares through the
 * glass; all its rays are lit by 34.3"). Until Dec 12, 2026 the event reached the sun's drawer and drew nothing. It is the level told to the body's fire (the glass's `fireLight`), which lights the core and
 * runs out along the rays: `more` the share more at its height, `upShare` the share of the event's length it rises over, `heldShare` the share at which it begins to fall. `rays`: the share more of the
 * rays' bright lines at its height (the glass's `rimTimes`, the lit lines' amount; 0: the lines as they are). Sunny's `more` and `rays` are starting numbers (the kit names none; by eye on the film's shot 8:
 * 0.3 and 1 were tried first and read as no flare). Haze's and Hot's 15% are the kit's. All the rays brighten as one: "in turn round the orb" is not drawn (the glass has no light of a ray's own). Smoke's flare is the smoke's own
 * (`coreLevel`, src/world/smoke). `still`: the kinds whose kit line reads "Reduced motion: ... no `flare`".
 */
export const KIND_FLARE = {
  name: 'flare',
  kinds: { sunny: { more: 0.5, rays: 2, upShare: 0.5, heldShare: 0.5 }, haze: { more: 0.15, rays: 0, upShare: 0.25, heldShare: 0.5 }, hot: { more: 0.15, rays: 0.15, upShare: 0.5, heldShare: 0.5 } } as Readonly<Record<string, { more: number; rays: number; upShare: number; heldShare: number }>>,
  still: ['sunny', 'hot'] as readonly string[],
} as const;

/**
 * THE FILM'S DRIP ON THIS WEEK (cut/CUTLIST.json, `tour:drip`, bar 22.1: "A drop falls from each rainy day's icon, the second on 22.3"; kit/spec/FILM.md: fires `drip` on "this week, rainy days", the instant its
 * start. SMALL ICONS' find of Dec 12, 2026, 2:56 AM MT: the cue reached no drawer and nothing was drawn for it). Under that cue every rainy day's icon (`codes`: Drizzle, Rain, Heavy rain, the two Showers,
 * Rain with a rainbow) lets `drops` drops go, the first at the cue's start and each next `everyBeats` after it. A cued drop is one more drop beside the icon's own, which go on in their own time: it comes out
 * of the cloud's foot beside the first lane (`gapShare`: how far toward the lane next to it, to the right for the first and to the left for the second; `aloneShare` of the span where no lane stands on that
 * side), whole by `outShare` of its fall, falls as long as a lane's own drop and sinks as one does. It is the first lane's drop drawn once more, so the cue makes no mesh and no program.
 */
export const DRIP_CUE = { name: 'drip', on: 'this week, rainy days', codes: ['I11', 'I12', 'I13', 'I14', 'I15', 'I16'] as readonly string[], drops: 2, everyBeats: 2, outShare: 0.3, gapShare: 0.5, aloneShare: 0.1 } as const;

/**
 * A row's icon on its way between Now's plate and This Week's pillar (index.ts, `standOf`; faults 360 and 362, a first form): its meshes are made at the nearest step of a ladder of sizes, each `ladder` times
 * the one before, and drawn up to half a step larger or smaller about the icon's middle. `restM`: how far under its rest a pillar's middle must stand for its icon to be on its way.
 * `ladder` 1.05 to 1.2 (Dec 11, 2026; FRAME's count D559: the same 29 buffers made anew in 40 of the frames 9 to 96 of Now to This Week, the row's icons' meshes at each step): a day's icon was made at 19, 25 and
 * 26 sizes in a move (Desktop, iPad, iPhone), now at 7, 9 and 9 (both rests among them); on Desktop, Now to This Week, a new size at the live frames 44, 84, 122 and 170 of the move's 240.
 * WHAT GOES BY THE MODEL'S SCALE (src/world/glass/dress.ts, `sized`, asked by `carried` in index.ts): the fire's ball and the vapour's masses. Without them the row's suns stood speckled all through the
 * move at 1.05 (the ball told at the mesh's size, the mesh drawn `grow` times it), and TODAY's cloud stepped at each new size (MEASURED, Desktop, live frames 168 to 170, grow 1.094 to 0.914: the cloud's
 * box +1.98 of 255 without, -0.14 with). WHAT DOES NOT: the tube's thickness (a mesh made smaller has a thicker tube for its size). At 4 (one size all the way) the cloud's outline stood thin to the
 * last frame of the move and doubled at rest (SEEN, Desktop, live 238 to 240): so the ladder stays fine enough that a step of the tube is not seen.
 * `rowWhole` (Dec 11, 2026; the week sun's dress, which cut in one frame at live 179 to 180 of Now to This Week): a sun that rides off its plate is the row's and the week's at once, the week's over the
 * row's as far here as the carry; the row's stays whole until this share of the carry and is gone at 1, so where both stand the sea behind shows through by no more than an eighth (at 0.75 of the way).
 * `overNearer`: the week's sun is drawn this share of the icon's span nearer the eye than the row's, so every point of it is before the row's (its rays are the thinner; a sun behind a cloud stands 0.12
 * of the span behind its cloud's middle, so the cloud stays before both).
 * `rowRungs` (Dec 12, 2026; index.ts, `rungsAhead`): how many of the ladder's first steps from the plate the door makes the row's sun at too (the sun is the row's until one plate width away: the
 * first step on iPad and iPhone, the first two on Desktop, by the lab's count of the frames).
 */
export const CARRY = { ladder: 1.2, restM: 1e-9, rowWhole: 0.5, overNearer: 0.03, rowRungs: 2 } as const;

export const BOLT = {
  /** The outline, counter-clockwise, in shares of the bolt's height about its middle (read by eye off I17). */
  outline: [[-0.1, 0.5], [-0.3, -0.06], [-0.04, -0.06], [-0.24, -0.5], [0.3, 0.1], [0.06, 0.1], [0.28, 0.5]],
  /** Its depth and its height as shares of its height and of the span. */
  depthShare: 0.16, heightShare: 0.44,
  /** How far the cap's edge leans outward: the share of the outline's direction in a cap vertex's normal. */
  bevel: 3,
  /** LAB (D1511 item 4), the rounded edge: the flat face stands this share of the height inside the outline (`rimShare`), no further than `rimMitre` times that at a sharp tip, and the outline lies `rimDrop` of the half depth behind the face. */
  rimShare: 0.06, rimMitre: 5, rimDrop: 0.6,
  /** The narrowest arm of the outline, as a share of its height (the step at the middle). */
  narrowShare: 0.2,
  /** The pulse of light runs down the bolt this many times a loop (kit/spec/MOTION.md 4.4, `bolt`: "crawls from its top to its tip once per 2 beats", "4 crawls per loop"; it stood at 2, by METHOD part 11, while no pulse was drawn). */
  pulsesPerLoop: 4,
  /**
   * The bolt's own light (MOTION 4.4, `bolt`: "The glass bolt always holds a low light that crawls from its top to its tip"; small: "The bolt's glow swells and falls once per 2 beats"; reduced motion:
   * "Glow swells once per loop"). A FIRST FORM (Brandon's order of Dec 11, 2026): one bell of the glass's own light within (`inner`), in the lightning's own colour (src/world/light/lightning.ts,
   * LIGHTNING.rgb, times `rgbTimes`), that walks `path` (the bolt's middle line, in shares of its height about its middle) and is never less than `low` of itself. No strike lifts it yet.
   * `radius`, `wholeRadius`: the bell's, in shares of the bolt's height (crawling; standing in the middle and swelling). `amount`: by eye, starting numbers. `most`: as a moon's, the most the hour's exposure may lift it.
   */
  /**
   * `image`: the pulse's share in the icon's IMAGE IN THE SEA (the mirror's pass; LAB, the lead's D1388, Dec 13, 2026). The image of a pulsing bolt lay on the sea under the row's day word, and at the
   * pulse's peak it lifted the ground the type's judge reads there. MEASURED on iPhone at the peak (frame 900), by knock-outs: with the pulse out of the image the bolt day's ground read 0.156 under Dust
   * at 1 PM, 0.252 with it whole (the word's line 0.141), and 0.171 at a share of 0.2; over the 25 kinds of the showcase at 1 PM that share added at most 0.016 (Dust), 0.005 or less on the other 24.
   * BY THE HOUR (the lead's D1471 item 4d, Dec 13, 2026; MEASURED, iPhone, Dust, frame 900, what the share adds over the image out, limit 0.02): 0.2 added 0.028 at 00:00 and 03:00, 0.030 at 06:00 and
   * 19:42, 0.031 at 22:00 (over the line by night and at dawn and dusk, where the sea is dark and the image is most of what is there); 0.12 added 0.018 at the worst (06:00, 19:42); 0.1, the share
   * here, 0.014 at the worst (06:00, 19:42), 0.010 at 00:00, 0.013 at 22:00, 0.008 or less from 09:00 to 17:00. The pulse on the icon itself, its cloud and its plate is as it was: only its picture
   * in the water is held.
   */
  /** LAB (D1751, 2): the right edge the light runs, top right to the notch, out to the wing, down to the tip (shares of the height, the outline's own corners); `inset`: how far inside the edge the line lies; `radius`, `rest`: the still bands' radius and their share of the low light; `half`, `runRadius`: the running band's half length and radius; `rim`: the bolt's own lit line (`BOLT.rim`, 16, is the guests' too: the bow, the wind, the icicles, the flakes, the funnel, the spiral and the curtain read it, and at 40 the hurricane's spiral stood in a halo); `cover`: the bolt's own pale body cover, a tenth of the guests' (`body.cover` 0.3, which the fog's bars, the wind's ribbons and the other guests keep whole; sitting 30, bytes: the number itself, it was `bodyShare` 0.1 times `body.cover`). */
  // Sitting 14 (the lead's eye: "the bolt is line art on all three"): the bolt's face was paler than the sky behind it, so only its lines were seen. `takesPerM`: the glass takes of the light that
  // passes through it, a metre, the same of every colour (no tint): the body stands darker than what is behind, as the picture's, and the lines stand on it (60: hardly darker; 180 and 300: a dark
  // navy blade; 1500: black). `wall.rimFar`: the line on the side turned from the sun leaves the sky's blue white for a warm one (the glass's line colour, D1863), as the picture's left edge. The
  // mesh's edge wider and rounder (`rimShare` 0.06 to 0.09 and 0.1, `rimDrop` 0.6 to 0.8 and 0.9, `bevel` 3 to 1.5) was tried and left: thicker line art by night, a lost outline by day.
  // LAB (I17 sitting 7, D1751 item 3): `legs`: the three still bands' shares, least at the top and most on the last leg to the tip, so the streak is not one even line.
  // `tube`: the bolt's own inner line (the glass's `tube`), so both of its sides show as clear glass with a bright edge by day.
  // LAB (I17 sitting 9, the lead's D1837: "flat pale line art" where approved has "a clear glass bolt with a bright warm rim"): the bolt's lines are warm (`wall.rimTint`, with `rim` 40 to 52 the same light as 1.3, 1, 0.7 at 40), brightest on the sides turned to light()'s sun and dim on the far ones (`wall.rimFacing`), a little wider (`rimThin` 3 to 2), and the dome's mirror image lies on its face (`sheen` 1 to 3). Tried and left: a brighter inner line with half the rim (a doubled white outline), three times the pale body (a flat grey face), blur 0.6 (nothing seen).
  // LAB (I17 sitting 8, "its last leg to the tip is all white, no clear glass"; "the bolt's left side is two thin stair-stepped lines"): the still bands half as wide (`radius` 0.02 to 0.01) and the last leg's 1.2 to 0.8, so clear glass
  // shows between the left line and the streak down to near the tip; the inner line nearer the outline and wider (`tube.inShare` 0.35 to 0.15, `wideShare` 0.15 to 0.25), so the two lines of the left side read as one.
  // Sitting 11 (the guests' sheet of Dec 14, 4:41 PM MT: on the dark sea the lab's bolt was far harder to see than main's white blade): the lines on the sides turned from the sun keep 0.8 of their light
  // (`wall.rimFacing.floor` 0.2 to 0.8), so the bolt is a whole bright outline on a dark sea; the middle stays clear and the right edge's streak is still its brightest light (D1751, 2). MEASURED on Desktop, F300,
  // the bolt's box at 10 PM, brightest 5 in 100 and mean: 160 and 44 at 0.2; 171 and 46 at 0.6; 179 and 49 at 1. A stronger or wider line (`rim` 80, 120; `rimThin` 1.4) moved nearly nothing.
  // Sitting 19 (the lead's eye on sitting 15: the bolt's "edges are still hairlines a pixel or two wide and stepped, for the picture's thick bright rim round a smooth body"): the still bands along the
  // right edge twice as wide and a little further in (`radius` 0.01 to 0.02, `inset` 0.02 to 0.03): a broad soft bright band down the right edge to the tip, the middle clear (LAB cells Q; frames 240, 300
  // and 360 seen by day and at 10 PM). At 0.03 the last leg was all white again; a wider inner line (`tube.wideShare` 0.5, `amount` 6) greyed the whole face. The left edge is still a fine line.
  // LAB (I17 sitting 25; D1973 term 3): THE BOLT'S OUTER EDGE. MEASURED on Desktop MON at 1 PM, frame 300: across the outline the luma went sky 99 to 178 in one pixel (the still bands lay 0.02 of the
  // height inside the outline, one radius, and the outline cut them at over half their height): the steps the lead saw. The bands lie 0.035 inside (`inset`), so they fall off before the outline.
  // The body takes half as much (`takesPerM` 100 to 50: by day it stood a dark slate, 71 against a sky of 99; the picture's is clear), the left edge's bands are fainter (`leftShare` 0.45 to 0.3) and the
  // right edge's brighter (`legs` 0.4, 0.7, 0.8 to 0.6, 1, 1.1). Lab cells E0 to E5, F1 to F3. Tried and left: inset 0.05 (the line stands off the outline, a double edge), radius 0.03 (a fat line), no take at all (a frosted body paler than the sky).
  // LAB (I17 sitting 26; D1973 term 3): the bolt's inner line (`tube`, sittings 7 and 8) is out: it lay on the outline's first pixel and was the hard line there (MEASURED Desktop MON 1 PM, frame 300, row 640:
  // sky 99 to 170 in one pixel on the left outline with it). The rim light is the still bands' alone, a little wider (`radius` 0.02 to 0.025) and on the left edge 0.6 of the right's (`leftShare` 0.3 to 0.6).
  // Lab cells V1 to V6. Tried and left: the line further in (`inShare` 0.3: a grey face), the mesh's edge all round with no side wall (`rimDrop` 1, `bevel` 8: the outline as hard).
  // The warm far line (`wall.rimFar.share` 1 to 0) was the stepped peach hairline on the left outline by day (lab cells G0 to G5, H1 to H5): the outline keeps the sky's own line there. A line of the bolt's own
  // (`rim` 30 and 80, `rimThin` 1 and 0.5, cells J1 to J4) brought the hard stepped outline back and was left. STILL WRONG: the bolt's light is the lightning's own lilac white; the picture's right rim is warm.
  // LAB (I17 sitting 28, bytes): with its own line at 0 and no inner line the bolt's wall colours (`wall`: rimTint, rimFacing, rimFar), `rim` and `rimThin` reached no pixel; they are out.
  // LAB (I17 sitting 29, bytes): `wall`: the outline's cover in pixels (was `coverPx`), the mirror image on the face (`sheen`) and what the glass takes of the light a metre, the same of every colour (was `takesPerM` 50), handed to the dress as they are.
  // Sitting 50 (lab only): the edge light graded, thin on the left and on the barb's top, bright down the right edge to the tip (D1751 item 2, D1973 term 3): `legs` 0.6, 1, 1.1 to 0.6, 0.15, 1.2,
  // `leftShare` 0.6 to 0.15, `radius` 0.025 to 0.02, `runRadius` 0.03 to 0.02. Lab cells q1 to q8 (Desktop F300, week 1 PM and Now 10 PM); the head is cell q5.
  edge: { inset: 0.035, radius: 0.02, legs: [0.6, 0.15, 1.2], leftShare: 0.15, rest: 2, half: 0.12, cover: 0.03, wall: { edgeCoverPx: 2.5, sheen: 3, absorbPerM: [50, 50, 50] as readonly [number, number, number] } },
  // Sitting 20 (D1973 item 3: "the bolt's edges smooth at 3 to 1, its body clear, rim light on both edges and brighter on the right"): the outline's own bright line was the stepped hairline (`edge.rim` 52 to 0:
  // the rim's light is the still bands' alone), the outline fades over more pixels (`edge.coverPx` 2.5 for the small bodies' 1.5), the bands lie nearer the outline (`edge.inset` 0.03 to 0.02) and the left
  // edge carries them too at 0.45 of the right's.
  // (was the word of `edgeLeft`) LAB (I17 sitting 20): the left edge, top left to the wing, in to the notch, down to the tip (the outline's own corners), for the left side's still bands (`edge.leftShare` of the right's).
  // Give back (lab only, after sitting 59): `edge.path` and `edgeLeft` out: they were the outline's last four corners from the top down and its first four; the light reads `outline`. No pixel moves.
  pulse: { mid: [0, 0.02], rgbTimes: 2.5, wholeRadius: 0.55, amount: 2, low: 0.35, most: 64, image: 0.1 },
  /** The bolt is a thick solid, not a pane: it bends by half its narrowest arm, keeps little picture of what is behind it (`blur`) and carries brighter edges (`rim`, times the glass's own lines). Its pulse of light waits for light() to carry the lightning (METHOD line 73). */
  // The lead's order eight, item 3 ("the drops and the bolt: ours flat, the picture's glass with a lit edge"): the bolt keeps more of the picture behind it (`blur` 0.8 to 0.3). By eye on Desktop, MON; the drops are not moved here.
  blur: 0.15, rim: 16,
  /**
   * The bolt's own colour (the lead's piece 5, item 4: a body colour, no pulse yet): a pale body all through the
   * glass, lit by light() as the cloud's vapour is (the sky's fill, the sun on its own side), so it is no lamp. One
   * soft mass `massShare` of the bolt's height wide, so the body is even; `depthAcross` and `cover` as the cloud's;
   * `bright` times the light. Starting numbers, by eye against the bolt of approved Desktop 01 and iPhone 01.
   */
  // The lead's D157 (the bolt as glass, not a flat white shape): its own fill (it took the large cloud's, 240 of the zenith), less cover, brighter edges.
  // The first look's fault 67 ("MON's bolt a flat pale-grey card"; the approved's is white glass with bright edges): the body covers less and is brighter (`cover` 0.4 to 0.3, `bright` 1 to 2.2). By eye.
  body: { massShare: 4, depthAcross: 4, cover: 0.3, bright: 2.2, sun: 0.3, fill: [3.0, 1.8, 0] },
} as const;

/**
 * I19 (Thunderstorm at night; kit/spec/MOTION.md 4.5: "Dark `vapour`; `gleam` on the crescent"): I17's dark cloud and bolt with I09's glass crescent behind the cloud's upper right.
 * TWO draws (the lead's ruling of Dec 6, 2026, 10:14 AM MT, 4 (iii): "I19 at 2 draws (crescent and bolt one mesh 1,368, dark cloud 3,380, together 4,748 of 6,000): YES. A third draw: NO"):
 * the crescent and the bolt are one mesh that names its two pieces (geometry.ts, `pieced`) under ONE dress, each stood at its own place in the one draw, drawn first; the dark cloud second.
 * The one dress is the crescent's (I09's `NIGHT_CLOUD.glass`: its own light within, its rim, its `blur`, its `sheen`, its tube) with the bolt's pale body added, and the glass's `pieceLook`
 * tells each piece its share of that body: `looks`, [share of the pale body, share of the dress's absorb colour]: the crescent none (clear), the bolt all.
 * WHAT THE ONE DRESS COSTS (the bolt no longer has I17's own): the bolt takes the crescent's `rim` (60 for `BOLT.rim`), `blur` (0.2 for `BOLT.blur`), `sheen` and the clear rim's inner line (`tube`).
 * Sizes and places MEASURED on the approved I19 (`references/approved/icons/platform`, its 975 px crop at 700, +-10 px), in shares of the icon's own box (459 by 475 px, taken as the span by its
 * height): the cloud 434 wide (0.88 for 0.91, so the crescent's horn stays inside the span), its middle 0.025 left of and 0.091 over the icon's; the crescent's outer circle about 190 across (0.193 of
 * the span its radius; `moonShare` is the moon's own span, 0.84 of which is that circle), its middle 0.31 cloud widths right of and 0.33 over the cloud's; the bolt 160 high (0.324), its middle 0.36
 * cloud widths under the cloud's. So I19's cloud is smaller than I17's (0.88 of the span for 1) and its bolt shorter (0.324 for 0.44): the picture's own proportions, the moon needing its room.
 * NOT BUILT: the lightning (D7, D8: the screen's one timetable; I17's turn first); the bolt's light on the plate and the water; the moon seen through the cloud's clear rim (the dark cloud is whole and hides it).
 */
// The lead's note of Dec 6, 2026, 12:08 PM MT ("where a crescent stands behind the cloud the cloud is told less than whole... Try 0.94 with the crescent raised, and keep the one whose bolt tip stands
// at the same height over the plate as I17's, so the row's feet line up"; "the bolt... about four fifths of the cloud's height, and it reaches the plate"; "the crescent is a flat white body. The
// picture's is thick clear glass, bright on its rim and dim within"): the cloud 0.88 to 0.94; the bolt is I17's own height and place (0.324 to 0.44 at 0.28 under the icon's middle, so the two tips
// stand at the same height by the same two numbers; four fifths of this cloud's height is 0.44); the crescent keeps its place (its top stands 0.15 of the span over the cloud's, a quarter of the
// cloud's height) and its own `moon`: less of its light within and less of the sky's mirror on its face than I09's (`lightShare` 0.6 to 0.2, `sheen` 6 to 2; at 0.1 nothing more was seen).
// The bolt's pale body at a half and at a quarter was tried: a darker blade, further from the picture's bright one, so it stays whole.
/**
 * LAB (I17 sitting 13, lands nowhere until a sheet passes): THE STORM CLOUD'S OWN SLOW LIGHT. kit/spec/MOTION.md 2.2: "An object whose turn has not come keeps its slow inner light"; the icons'
 * table, I19: "A storm lit from inside at night"; `lightning.glow`: "A soft light moves inside the cloud and fades"; 3.8: "a faint purple light wanders inside the cloud at ±5% (1 cycle per
 * loop), so the cloud is never dead between flashes". Until now the icon's cloud had no light within: at 10 PM it stood a near black body in a thin outline (my eye on sitting 12, wrong 1).
 * One soft bell of the glass's own light within (`inner`), in the lightning's own colour (LIGHTNING.rgb times `rgbTimes`, as the bolt's), that wanders once a loop about `at` by `sway` (shares
 * of the cloud's width about its middle), `radius` round and drawn out `half` to either side; `amount` at its middle level by night (from `NIGHT_RIM.fullDeg` under the horizon down), `day` its share from the horizon up, `breath` either side of it; `most` as the bolt's. Its picture in the
 * sea keeps the bolt's share (`BOLT.pulse.image`, D1388).
 * THE LIT WALL (`ring` over 0; the form that stands): the glass lays a body's own light OVER its vapour (shaders.ts, "the body's own lights, after its milk"), so the bell in the cloud's middle
 * stood as a pale fog over the smoke at every strength (SEEN, Desktop, Now at 10 PM, F300: 1 a white blob, 0.03 to 0.2 a lilac smudge, a band a pink bar; by day a pink smudge). So the light lies
 * along the inside of the wall, where the glass is clear: a band over the crown of each of the four outer masses (`ring`: how far out from the mass's middle, a share of its radius; `ringHalf`:
 * the band's half length, the same share) and one along the foot (`footUp` over the lowest point, `footHalf` to either side, `footShare` of the others' amount: at 1 a hard bar, at 0.5 still a
 * bar), the smoke dark between them; the brightest place goes round the wall once a loop (`run` either side of the level). By eye on Desktop, MON at 1 PM and Now at 10 PM, F300, 31 lab stills
 * a side. Sitting 14 (the lead's eye: "a broad flat lilac band with stepped edges and a pale bar along the lower lobe ... the cloud's lit wall outshines the crescent"): the bands are thin, short and
 * faint (`radius` 0.04 to 0.025, `ringHalf` 0.9 to 0.6, `amount` 0.2 to 0.06) and the foot's is gone (`footShare` 0.3 to 0): on the guest with the Moon the cloud's 99th percentile of luma is 141
 * where the crescent's face has a mean of 151 (MEASURED on the built head, Desktop, Now at 10 PM, F300; at sitting 13 they were 181 and 153). STILL WRONG: a faint lilac line, not light in glass; the smoke itself takes none of it (the glass's to give: a body's light under its vapour). NOT BUILT: the events (`lightning.glow`, `lightning.strike` on the screen's one timetable).
 */
// Sitting 21 (the lead's D1973 item 4, "by night the knot not black"; his eye on every sheet since 14, "the flat lilac band"): the world's lab option `inner.under` (agent/world-inner-under-lab d9df88001: a body's
// own lights hidden by its own vapour) lets the light stand in the cloud's middle again, UNDER the smoke: one soft bell (`ring` 0.72 to 0, `radius` 0.025 to 0.12, `half` 0.1 to 0.15, `amount` 0.06 to 0.1,
// `under` 1). LAB cells B (Desktop F300, Now at 10 PM): the band on the outer lobes is gone, a soft light stands round and between the smoke's layers; the cloud's darkest hundredth 2.9 to 14.0 beside a sky
// of 29.3; its brightest hundredth 107 to 115. At `amount` 0.5 and 1 a pale fog. By day (`day` 0.1) no change seen.
// Sitting 47 (lab only): the light kept inside the wall. At sway 0.12 and half 0.15 it stood past the inner line as a lilac haze on the clear glass (the smoke is in the middle since sitting 44); `amount` 0.1 to 0.14 keeps the knot's luma.
export const STORM_GLOW = { sway: [0.04, 0.03] as readonly [number, number], radius: 0.12, half: 0.05, amount: 0.14, day: 0.1, breath: 0.05 } as const; // give back after sitting 59: `rgbTimes` 2.5 and `most` 64 out, they were the bolt's own (`BOLT.pulse`), which the cloud's light now reads; // sitting 23: the lit wall's numbers (`ring`, `ringHalf`, `run`, `footUp`, `footHalf`, `footShare`) and its path are gone; nothing read them since sitting 21
export const THUNDER_NIGHT = {
  cloudShare: 0.94, moonShare: 0.46, boltShare: 0.44,
  /** The crescent's glass where it differs from I09's (`NIGHT_CLOUD.glass`). */
  // The lead's 12:08 PM MT, 1 ("The crescent is a flat white body. The picture's is thick clear glass, bright on its rim and dim within"): the light within lower still (`lightShare` 0.2 to 0.03). SEEN: the
  // body dimmer inside its rim. STILL NOT THE PICTURE'S: pale and thin, not thick clear glass.
  // The lead's ruling of 2:54 PM MT, (b): the median luma of the picture's crescent body against ours at 0.03, 0.1 and 0.2, the nearest taken. MEASURED Dec 6, 2026, 6:43 PM MT: the picture's 199
  // (its sky beside it 91); ours on the night row at frame 600, the upper horn, 65 at 0.03, 104 at 0.1, 128 at 0.2 (our sky beside it 6). The nearest is 0.2. By eye it is a flat tan body, not thick clear glass.
  moon: { lightShare: 0.2, sheen: 2 },
  looks: { moon: [0, 1], bolt: [1, 1] },
  /** The crescent through the cloud (the lead's D2180 item 3; the world's half, the glass's `arrival.disc` and `discRim`): a ball at the crescent's place, `radiusShare` of the span; inside it the cloud is left at `disc[0]` of itself, coming back from `disc[1]` of the ball's radius; `rim`: the cloud's outline stays whole across it where its face turns from the eye under this. */
  through: { radiusShare: 0.23, disc: [0.5, 0.6], rim: 0.95 },
} as const;

/** Where the three ball moons stand over the plate, in shares of the span from the icon's middle. */
const MOON_BALL_AT = [0, -0.02, 0] as readonly [number, number, number];
/**
 * I37, I38 and I39 (Half moon, Gibbous, Full moon; kit/spec/MOTION.md 4.5; icons/platform I37 to I39): a ball of clear glass with a pearl-white lit part inside it, the two cut apart by a sharp
 * line. Two bodies of the one glass, two draws: the whole clear ball first, then the pearl, a half ball a hair larger than the ball (`coreShare` 1.02: the glass writes its depth, so a pearl inside the
 * ball, at 0.93, was hidden whole behind the ball's front face; the first lit still of Dec 6, 2026, 5:44 PM MT) with its dome turned from the right toward the eye by the code's `turnDeg` (0: the half;
 * 90: the whole disc), so the line between pearl and clear is the half ball's own edge, a straight line on I37 and half an ellipse on I38. The pearl is a body and not the ball's own light alone because
 * a light within is a soft bell and cannot draw that sharp line. The drawer turns the pearl to the eye from wherever its plate stands (index.ts, `towardEye`): unturned, the half read as a gibbous on
 * the row's left plates and as a thin half on its right. The pearl is the moon's own light (a moon is a light, D91): the glass's `inner` light in `NIGHT_MOON.light`'s colour, one wide bell over the pearl (`light.radius`, in ball
 * radii; `light.at`, its middle from the pearl's own, in ball radii: low and to the right, where the pictures' pearls are brightest; `light.amount`: at 1.6 and 0.8 the pearl burned white with a halo
 * round it, at 0.3 it was a grey disc; three rounds of LAB stills on Desktop's night row, 5:44 to 5:49 PM MT) and the gleam's band (`MOON.gleam`) crossing it once a loop. No fill, no lamp, no pass, and it throws nothing on the plate or the sea.
 * `radiusShare`: the ball's radius, of the icon's span (MEASURED on the three pictures: the ball about 0.6 of the plate's width across). `roundShare`: the half ball's edge is rounded by this
 * share of its radius (D113). Starting numbers, by eye on Desktop's night row beside the three pictures.
 */
export const MOON_BALL = {
  row: 'today-night-moon', codes: ['I37', 'I38', 'I39'] as readonly string[],
  radiusShare: 0.4, coreShare: 1.02, roundShare: 0.05, turnDeg: { I37: 0, I38: 22, I39: 90 } as Readonly<Record<string, number>>,
  // THE SMALL BALL MOONS' PITS AND CORNERS (Dec 13, 2026, 2:45 AM MT; MEASURED on main e078f60d, iPhone, the icons' frame by day and by night, cut at 3 times): the pearls of I37, I38 and I39 held dark
  // pits, the same places at every hour, and the clear half's outline was a polygon of 12 sides (the small ball was the sun's small cut, 12 round, 6 rings; the small pearl 16 round, 6 rings).
  // THE CORNERS: the small ball is cut `ballFine` times the sun's (24 round, 12 rings) and the small pearl 24 round, 8 rings: a side now leaves the round by 0.9 percent of the radius, under half a
  // pixel of a list's ball. Both bodies together stay inside a small icon's 1,200 triangles (36 and 32 round, tried first, were 2,184). The medium cuts stand.
  // THE PITS: a finer cut alone did not cure them (2:42 AM MT, the same frame: they moved and were more). In the lab the pearl at 1.08 of the ball: none; the pearl's edge cover at 0: as many. So the
  // two bodies meet in the depth's own grain at a plate's distance, and on Desktop's medium ball too (specks along the straight line). `nearer`: the pearl over a plate is drawn nearer the eye by this
  // share of the ball's radius, its outline on the screen where it was (the drawer's `nearerM`, as the Moon screen's lit part has it: `screen.nearer`).
  rings: { medium: 14, small: 8 } as Record<'medium' | 'small', number>, steps: { medium: 40, small: 24 } as Record<'medium' | 'small', number>, roundSteps: { medium: 3, small: 1 } as Record<'medium' | 'small', number>,
  ballFine: { medium: 1, small: 2 } as Record<'medium' | 'small', number>,
  nearer: 0.15,
  // The clear ball bends what lies behind it (the lead's word of Dec 6, 2026, 7:00 PM MT, 2: "the dark half is an empty outline where the pictures' dark half is a clear ball that shows the sea and sky
  // turned over"): `reachM`, how far behind the ball its leaving ray is landed on the picture behind. At a finger's 0.06 (what it had) the sight went nearly straight on and the half was empty; at the sun
  // ball's 0.3 a soft paler foot; at 3 the sea's line stands turned over across the half, by day and by night. 2.5 is the glass's own for a small ball (`GLASS.smallReachM`). `sheen` 8 with it: nothing seen more.
  ball: { rim: 30, rimThin: 6, reachM: 2.5 },
  /**
   * THE CLEAR BALL HAS NO IMAGE IN THE SEA over a plate, a pillar or in a row (kit/FAULTS.md row 558, the lead's D1059 of Dec 13, 2026: "a blue cross" in This Week's water on iPhone under the full moon at 11 PM).
   * FOUND by knock-out, iPhone, /week?kind=full_moon&time=23:00, frame 372: the cross was the sea's image of this ball's rim light (`ball.rim`), where the rippled image of the ball's outline stood out past the
   * pearl's; the ball out, or its rim at 0: gone; the pearl out: stronger. `false`: the ball is not drawn in the mirror's pass and the pearl alone has an image, as the moon had before the ball. The Moon
   * screen's ball keeps its image (`screen.imageNear`).
   */
  plateImage: false,
  pearl: { rim: 4, rimThin: 2, blur: 1 },
  // By eye on the night row beside the three pictures (Dec 6, 2026, 6:46 PM MT): the wide low bell ([0.2, -0.2], radius 1.2, amount 0.55) was a flat matte grey disc. A tighter one high on the lit part gives the
  // pearl a ball's form, brightest above and falling off below. Toward the clear half ([-0.25, 0.25]) the light stood as a grey haze in the clear glass; at radius 0.55 with amount 1.2 a hard lit ball with a black foot.
  light: { at: [0.2, 0.25] as readonly [number, number], radius: 0.8, amount: 0.85, gleamHalf: 1 },
  // AT THE SMALL SIZE (an icon's span 48 CSS px or less: the hour ring, the list, the iPhone's week row; never the Moon screen's ball), by the lead's ruling of Dec 8, 2026, 3:41 AM MT beside the cut
  // (approved Free full-moon, its face (232, 225, 225)): the bell above left the full moon's left third dark at a few px (it read as a phase) and the face grey, (198, 197, 195) on the iPhone ring. The bell as
  // wide as the pearl, brighter, in a rose of its own in place of the moon's light: (229, 222, 222) on the ring, (235, 228, 228) on the Desktop list, red over green by the cut's 7. The list reads 6 over
  // the ring at any one setting, so the pair sits 3 under and 3 over the cut; the amount moves the face, the colour its tint (at 1.3 the list stood (236, 230, 230), at 1.0 the ring (224, 216, 216)).
  // At bell 1.4 the wall was lost; a tan (0.40, 0.30, 0.21) at the old amount read tan; with blue under green, cream (229, 223, 217). No cloud at this size (ruled): round lights read as spots, lines as bands.
  small: { rgb: [0.45, 0.34, 0.34] as readonly [number, number, number], radius: 1, amount: 1.25 },
  /**
   * THE MOON SCREEN'S BALL (the stage's row `moon-ball`; a seam the lead granted Dec 7, 2026, 11:22 AM MT; kit/spec/MOTION.md 6.5; approved Desktop 8, iPad 8, iPhone 8): the same clear ball as wide as its
   * box, cut `fine` times finer (a large body of METHOD's table, hundreds of px across), and in it the lit part at the day's own share of the ball's face by area, on the right of a moon that
   * grows and on the left of one that wanes: under `half`, I06's crescent between its outline and the terminator's half ellipse (geometry.ts, `crescentForm`); from `half` up the half ball,
   * turned (as I37 to I39; a crescent that near the half has a line for its ellipse). `share`: the lit part's radius, of the ball's, so the clear wall is seen round it. `nearer`: the lit part
   * is drawn nearer the eye along the eye's own line, smaller by as much: it is seen where it stands in the ball and the ball's front face, which writes its depth, does
   * not hide it. A half ball by this many ball radii (over the ball's depth at the half ball's outline, 0.1); a crescent by `nearerFlat` and by the ball's depth at its inner edge (index.ts, `moonBallPieces`), so the stage's stars, half a ball's width nearer the eye than the ball's middle, stand before it while the moon is under 35 percent lit (a waning crescent of 36 to 47 percent reaches a star's place and stands before it: not mended). `least`: under this lit share nothing is lit and the ball is clear (a new moon, and a ball with no value). Starting numbers, first making.
   * `ball`, `glass`: the ball's and the crescent's own glass at this size, by eye in five LAB stills of Desktop's Moon screen beside approved Desktop 8 (Dec 7, 2026, 12:50 to 12:56 PM MT). The first drawing wore
   * the plates' dress (the small bodies' glint, gain 400, tight 60; the ball's rim 30, thinned by 6; I06's crescent): on a ball 830 px across the low sun's glint was a burning orange band a tenth of the ball
   * wide down the whole left limb with a halo outside the outline, and the same line stood down the crescent's inner edge (rim at 0 and reach at 0.3 each left the band as it was: it was the glint). `glint`: at
   * gain 40, tight 60 a soft warm arc and no burn; at 100 and 400 a short hot point with a small halo; between them (`crescent.glint`: the crescent keeps it). THE BALL'S OWN (the lead's row of Dec 12,
   * 2026, 3:29 PM MT: a hot round point of light inside the ball at the upper left, by the upper star, and the picture has none): MEASURED on the live page with the ball's gain at 0, the point's
   * warm halo went and a small core stood (not this number: the stage's star heart by the world's reading), so the ball's own gain is 0 and the crescent's is as it was. `rim`, `rimThin`: the outline as a fine line (the picture's). The crescent: no image
   * through it (`blur` 1: the picture's is a solid pearl), its outline and its inner line quieter (`rim`, `tubeAmount`; at I06's 10 and 4 it stood as a sheet with two edges), its light whole.
   * `pearlFine`: the crescent cut this many times finer than I06's (the lead's fault of Dec 7, 2026, 1:14 PM MT, the toothed top horn at three times the size): I06's cut is a plate icon's (72 stations by
   * 24 round, for a body 100 px across); 990 px across, the outline's pale line and its cover stepped from one facet to the next and stood as teeth along the horn. Six LAB stills of Desktop's Moon screen
   * (2:11 to 2:28 PM MT): the cover alone at 0, 0.5, 1.5 and 3 px left the teeth (at 3 the inner edge took dark notches); at 4 times the cut (288 by 96; 55,296 triangles where 3,456 stood, in the
   * one draw) the line is even. The steps of one pixel that remain are the page's own. 2 and 3 were not drawn.
   * `light`: THE HALF BALL'S OWN BELL ON THE SCREEN (Dec 12, 2026, 3:05 to 3:12 PM MT; the stage's open row "Moon's full disc flat"). SEEN on Desktop at lit 1: under the plates' bell (0.85, 0.8 of the pearl,
   * low and to the right) the full face stood a flat grey, (165, 166, 167) at its middle, with the ball's glint as its one light. At 2.4 and a radius of 1 the middle read 212; at 3.4 and 1.1, a little
   * up and to the left, 224 at the middle falling to 195 near the limb (the approved Free full-moon's face (232, 225, 225)): a pearl ball. A 78 percent gibbous under it: a bright pearl, the clear half dark.
   * The crescent (under `half`) is I06's and reads none of it.
   * MENDED Dec 12, 2026, 8:05 PM MT (the lead's D754 and D761; faults row 479, found by the stage's and the world's seats): on main's sky as it stands now the 3.4 and 1.1 stood a flat white disc in
   * a white glow. MEASURED on Desktop, kind=full_moon, frame 0, the grey level at four points of the face (1500,600 / 1700,900 / 2000,1200 / 1400,1100), the median of the face's box and the stars' dark
   * arms: 243, 245, 227, 237, median 239, stars 141, where main's (the plates' bell) are 185, 209, 153, 139, median 180, stars 30. At 0.85 and a radius of 0.9: 201, 214, 158, 185, median 188, stars 38:
   * a grey pearl that falls to its limb, navy stars, no glow outside the ball. Others drawn: 0.85 at 1.1 (206, 214, 177, 195; flatter), 1 at 0.8 (204, 219, 149, 183), 1.2 at 1.1 (219, 225, 191, 209;
   * the stars grey blue, 78).
   * `most`: THE BELL BY THE HOUR (the same mend). The 3.4 was fit by eye at the Moon page's own hour, dusk (the sun 7.5 degrees up), where the picture's exposure is low, and the bell was given 4 times
   * at the most toward dusk (the stand-in's `NIGHT_MOON.light.most`): so the dusk's 224 was 3.4 times 4, and the same 3.4 at deep night, where the share is 1 and the exposure at its most, burned white.
   * The amount is now the deep night's fit and the bell may be given the crescent's own most (I06's `MOON.light.most`, 64) toward dusk, so the half ball and the crescent beside it keep their light
   * through the same hours (index.ts, `moonShare`: the light times the exposure stays what it was fit at). The plates' half balls keep the stand-in's 4.
   * `imageNear`: THE BALL'S IMAGE IN THE WATER (the same row: "Moon's ball too high for its image (Desktop, iPad)"). MEASURED on approved 08 beside ours (3:15 PM MT): the picture's image begins 32 CSS px
   * under the ball's foot on Desktop, 33 on iPad, 26 on iPhone; ours began twice the hover under it (125 px on iPad, outside the frame on Desktop). The seat is the stage's and the kit's (0.084 m over the
   * water) and stays: in the mirror's pass alone the ball is drawn lower by this share of its foot's height over the resting water (1: as if it stood on the water), so the image begins one hover under
   * the foot: at 0.92 of Desktop's height (the picture's 0.92), 0.90 of iPad's (0.89), 0.70 of iPhone's (0.72). STILL WRONG: the image is a dark ball with a pale outline, the picture's a blaze of light.
   * `places`: where the screen's ball stands in the stage's box: at its middle (the lead's ruling of Dec 8, 2026, 9:12 AM MT). It has no code of its own and took the half moon's place of a plate icon
   * (`PLACES.I37`, 0.02 of the span under the box's middle: 0.0132 m of the stage's 0.66), and stood 11 px under the staged outline (the tools' outline box). The plate icons keep theirs.
   * The box's own size and place beside approved 08 are the stage's, open (the lead's ruling of Dec 8, 2026, 10:27 AM MT: the picture decides, not the outline).
   * `pearlLess`: THE PEARL BY LEVEL (the lead's fault and order of Dec 7, 2026, 5:49 and 6:07 PM MT: the Moon screen on iPhone at low drew 227,858 triangles where the kit's table has 150,000; "the fewest
   * that holds the horns at that size's own pixels"): the cut at a layout's lower levels, where the page draws fewer pixels (the level's pixel ratio: 1 at low, 1.25 or 1.5 at medium); a level not named,
   * `high`, `final` and a capture are whole (`pearlFine`), so no still moves. By the stations a pixel: whole on Desktop's still is 288 stations round a crescent 990 px across, one every 5.4 px, the cut
   * found even; each row keeps a station every 5.4 px or nearer at its own pixels (iPhone's ball 220, 330 px; iPad's about 415, 520 px; Desktop's 495, 740 px across at low, medium).
   */
  screen: { row: 'moon-ball', places: { moon: [0, 0, 0] } as Readonly<Record<string, readonly [number, number, number]>>, fine: 6, pearlFine: 4, pearlLess: { iphone: { low: 1, medium: 2 }, ipad: { low: 2, medium: 3 }, desktop: { low: 2, medium: 3 } } as Readonly<Record<string, Readonly<Record<string, number>>>>, share: 0.995, nearer: 0.15, nearerFlat: 0.02, least: 0.005, half: 0.47, ball: { rim: 6, rimThin: 12, glint: { gain: 10, tight: 150 }, reachM: 30, seenWide: 1 }, crescent: { glint: { gain: 60, tight: 150 } }, light: { at: [-0.1, 0.15] as readonly [number, number], radius: 0.9, amount: 0.85, most: 64 }, imageNear: 1, glass: { lightShare: 1, blur: 1, rim: 6, sheen: 1, tubeAmount: 1 } },
};

/**
 * THE MOON IN A KIND'S PLACE BY NIGHT (the lead's rulings D687 and D724 of Dec 12, 2026, 6:46 and 7:23 PM MT: "at night the sun's ball does not stand in Haze's or Smoke's sky. The kind's place holds
 * the Moon ball when the place's moon is above the horizon at that hour, with the place's own phase"; "the sun's body leaves over 0 to -3 degrees, the Moon comes over -3 to -6. Never two bodies in one
 * seat"). The stage (src/scenes/kind-moon.ts, the kinds' seat) places the row `MOON_BALL.screen.row` in the kind's orb's box and says how far the Moon is here in the row's value `show` (0 to 1); the
 * Moon screen's own row names no `show` and is whole, as before. Here: the share of the ball's glass that is drawn, `show` times the kind's air (`KIND_MOON_AIR`: how much of the Moon the kind's air
 * lets through; the Moon wears the Moon screen's own dress, no number of it is changed, and the glow about it is the kind's veil, not the ball's). The crescent's form is not touched.
 * MEASURED in the lab (Desktop, Denver, 10 PM, lit 0.22, the ball 0.5 of the Moon screen's width): whole (1) the crescent stands as white as on the Moon screen in a sky far thicker; 0.6 shown beside it.
 */
export const KIND_MOON_AIR: Readonly<Record<string, number>> = { haze: 0.6, smoke: 0.6 };
export function kindMoonHere(kind: string | null | undefined, show: unknown): number {
  if (typeof show !== 'number' || !Number.isFinite(show)) return 1;
  return Math.min(1, Math.max(0, show)) * (typeof kind === 'string' ? KIND_MOON_AIR[kind] ?? 1 : 1);
}

/** Where the pieces of each icon stand: x, y in shares of the span from the icon's centre, z toward the camera. */
export const PLACES = {
  I01: { sun: [0, 0, 0] },
  // The 9:43 PM order, (d): the sun behind the cloud as the approved has it (upper right, about a third of the cloud's width right and up of its middle, the cloud across its lower left): the sun lower
  // (0.14 to 0.1), the cloud a little higher (-0.1 to -0.07) and larger (`CLOUD.beforeSunShare` 0.8 to 0.84), and the cloud takes less of the ball's light (`milk.near` 0.55 to 0.06 by the 10:18 PM order: with the brighter mass the ball's light made it a muddy beige). By eye on Desktop, SAT.
  // The lead's ruling of Dec 8, 2026, 4:18 PM MT, item 2: on the row I03 stood high (SAT's widest rows at 1200 for the picture's 1216, WED's at 1177 for 1202). Fitted at 1 to 1 on Desktop's SAT and WED
  // at frame 600, by a grid in the still's px over the picture and ours: the cloud's top, foot and ends and the ball's top and right edge. The cloud down 0.085 of the span (-0.07 to -0.155), the sun down
  // 0.085 (0.1 to 0.015) and a little left (0.17 to 0.165) and larger (`SUN.behindShare`), so it stands behind the cloud's right shoulder as the picture's does. (At 0.045 down, the first number said, the
  // cloud's top stood 14 px over the picture's on SAT.)
  // After, by the tools' ruler (`npm run week-wall`, across frame 240, height frame 600), the body's 27 widest rows begin: SAT 1218 for the picture's 1216 (it was 1200), WED 1191 for 1202 (it was 1177):
  // WED is still 11 px short, and the two days differ by 14 rows in the picture and 27 in ours, which is the hover's wave and not this place.
  I03: { sun: [0.165, 0.015, -0.12], cloud: [-0.09, -0.155, 0.1] },
  // I09: where the approved has them (the moon's outer circle's middle up and right of the icon's, behind; the cloud low and left, in front).
  // MEASURED again on the approved I09 at its full 2816 px (Dec 6, 2026, 10:36 AM MT, +-10 px): the cloud's box 786 by 461; the moon's outer circle through its left side and both horn tips 470 across,
  // its middle 0.28 cloud widths right of and 0.29 up from the cloud's middle. Ours stood 0.30 and 0.33: the moon comes down 0.035 of the span (0.16 to 0.125).
  I09: { moon: [0.24, 0.125, -0.12], cloud: [-0.03, -0.14, 0.1] },
  // The same lab cell: the rain cloud stood 2 to 5 px lower than the picture's over its drops on Desktop at the new gap; its place 0.16 to 0.18 of the span (I12, I11, I13 and I17; the drops and the bolt are not moved).
  I12: { cloud: [0, 0.18, 0] },
  // Group 2 (`RAINS`): the cloud where I12's stands.
  I11: { cloud: [0, 0.18, 0] }, I13: { cloud: [0, 0.18, 0] },
  // The guest codes' own bodies, group 1: I20's cloud where I12's stands; I16's a little left, its bow behind (the bow's own middle is `BOW.at`); I27's cloud over its bars; I25's ribbons about the icon's middle.
  I20: { cloud: [0, 0.18, 0] }, I16: { cloud: [-0.14, 0.17, 0], bow: [0, 0, -0.12] }, I27: { cloud: [0, 0.15, 0], bars: [0, 0, 0] }, I25: { wind: [0, 0, 0] },
  // Group 2 of the guests: I21's cloud up and left, its ribbons and flakes about the icon's middle before it; I24's cloud where I12's stands, its icicles under it; I28's and I29's sun behind, the bars and the strands before it.
  I21: { cloud: [-0.08, 0.2, 0], wind: [0, 0, 0.05], flakes: [0, 0, 0.1] }, I24: { cloud: [0, 0.18, 0], icicles: [0, 0, -0.02] }, I28: { sun: [0, 0, -0.2], bars: [0, 0, 0.14] }, I29: { sun: [0, 0.0, -0.12], strands: [0, 0, 0.1] },
  // Group 3 of the guests: I30's ribbons about the icon's middle; I31's sun and I32's flake left of the thermometer; I33's dark cloud over its funnel.
  // The last six: I22's and I23's cloud where I12's stands; I26's cloud up and left over its ribbons; the spirals and the curtain about the icon's middle.
  I22: { cloud: [0, 0.18, 0] }, I23: { cloud: [0, 0.18, 0] }, I26: { cloud: [-0.05, 0.19, 0], wind: [0, 0, 0.05] }, I34: { spiral: [0, 0, 0] }, I35: { spiral: [0, 0, 0] }, I36: { curtain: [0, 0, 0] },
  I30: { wind: [0, 0, 0] }, I31: { sun: [-0.088, 0, 0], thermo: [0.405, 0, 0] }, I32: { flakes: [-0.13, 0.0, 0], thermo: [0.39, 0, 0] }, I33: { cloud: [0, 0.2, 0], funnel: [0, 0, -0.02] },
  // Group 2's three of three bodies (`TRIOS`): the body behind at I03's depth; a drop's place is its lane's (`DROPS.lanes`), so `drop` is the icon's middle.
  I14: { sun: [0.246, 0.31, -0.12], cloud: [-0.02, 0.15, 0] },
  I15: { moon: [0.292, 0.289, -0.12], cloud: [-0.018, 0.14, 0] },
  I18: { sun: [0.243, 0.203, -0.12], cloud: [-0.072, 0.117, 0], bolt: [-0.07, -0.28, 0] },
  // LAB (I17 sittings 57 and 58): the cloud was tried lower (`cloud` 0.18 to 0.1) so the bolt's top stood behind the foot as on approved, and taken back: at row size the small bolt was mostly hidden (iPhone Now's
  // ring and hour row, seen), the icon stood 12 px short and low in its cell on Desktop, and the reason first given (12 px of sky between cloud and bolt) was a wrong measure: the bolt's top stands at the foot's line.
  I17: { cloud: [0, 0.18, 0], bolt: [0.0, -0.28, 0] },
  // I19: where the approved has them (`THUNDER_NIGHT`): the dark cloud across the middle, the small crescent behind its upper right, the bolt under its middle.
  I19: { moon: [0.273, 0.289, -0.12], cloud: [-0.025, 0.091, 0], bolt: [-0.012, -0.28, 0] },
  // Group 1 (`PAIRS`): where the five pictures have them, in the frame I03 stands in (the picture's px from (1410, 772) over 860), moved so each icon stays inside its span. The body behind at I03's depth.
  I02: { sun: [0, 0.08, -0.12], cloud: [-0.145, -0.045, 0.1] },
  I04: { sun: [0.2, 0.11, -0.12], cloud: [-0.02, -0.04, 0.1] },
  I05: { back: [0.17, 0.16, -0.12], cloud: [-0.05, -0.07, 0.1] },
  I08: { moon: [0.01, 0.07, -0.12], cloud: [0.2, -0.165, 0.1] },
  I10: { moon: [0.26, 0.2, -0.12], cloud: [-0.03, -0.06, 0.1] },
  // I37, I38, I39: the ball over the plate's middle, as the three pictures have it (`MOON_BALL.at`).
  I37: { moon: MOON_BALL_AT }, I38: { moon: MOON_BALL_AT }, I39: { moon: MOON_BALL_AT },
} as const;

/**
 * `ice`'s icicles (kit/spec/MOTION.md 3.11: "about 16 icicles on its underside"; Brandon's order of Dec 11, 2026, by the lead at 1:13 PM MT: the missing parts first, each as a first form that runs).
 * A FIRST FORM, in place of the stand-in's one grey box: sixteen tapered rods of clear glass in one mesh and one draw, hung from the top of the stage's box (`now.icicles`), which is the cloud's underside.
 * Read by eye on the approved picture `Showcase Freezing Rain and Sleet`. NOT YET: the film of water running down each (the kit's leading motion), the bead at a tip, the glaze over the cloud.
 */
export const ICICLES = {
  /** The row of `parts/PARTS.json` this body is. */
  row: 'ice-icicles',
  /** Each icicle: [its place across the box, -0.5 to 0.5; its length; its root's radius; its place in depth, -0.5 to 0.5]. Length and radius are shares of the box's WIDTH (the picture's longest is half the row's width; ours a little less, 0.45, so its point stays off the plate of ice on the close view). */
  list: [
    [-0.5, 0.12, 0.026, 0.1], [-0.415, 0.3, 0.034, -0.2], [-0.32, 0.36, 0.04, 0.25], [-0.24, 0.2, 0.028, -0.3], [-0.195, 0.21, 0.03, 0.35], [-0.14, 0.06, 0.02, -0.1],
    [-0.09, 0.11, 0.028, 0.2], [0.01, 0.45, 0.07, 0], [0.075, 0.22, 0.034, -0.3], [0.165, 0.26, 0.034, 0.3], [0.23, 0.19, 0.028, -0.15], [0.27, 0.07, 0.02, 0.4],
    [0.305, 0.12, 0.026, -0.35], [0.345, 0.33, 0.038, 0.15], [0.4, 0.05, 0.02, -0.2], [0.49, 0.27, 0.036, 0.05],
  ],
  /** How far each root stands above the box's top, a share of the box's width, so no icicle hangs free of the cloud where its underside is not level. */
  buryShare: 0.09,
  /** The power the radius falls by toward the tip (1: a straight cone; under 1 a fuller rod with a quick point) and the tip's own radius as a share of the root's. */
  taper: 0.8, tipShare: 0.12,
  /** The ridges ice grows in: this many to a box width of length, each this share of the radius. */
  ridges: { perWidth: 28, amount: 0.14 },
  /** Rings along one and steps round one. */
  rings: 14, steps: 10,
  /** The glass: `cold`'s crystal's to begin with (clear, bright on its rim, the sky seen through it, the sun mirrored down each ridge). */
  glass: { rim: 30, rimThin: 1, reachM: 0.06, blur: 0.5, opacity: 0.85, glint: { gain: 150, tight: 60 } },
  /**
   * THE DRIP (kit/spec/MOTION.md 3.11: "Events: `drip`, the largest icicle sheds a big bead"; 2.4: "one large bead swells over 1 beat, lets go, falls"; the film's cue `closeups:run2`, "A drop lets go
   * from the ice", which no drawer read: Dec 12, 2026). A FIRST FORM: one round bead of the icicles' own clear glass under the event `drip`, at the point of the icicle `icicle` of the list (the longest).
   * `acrossShare`: the bead's width, a share of the box's width (the picture's beads at the points are about 0.025; the event's is "a big bead", yet the longest point hangs 0.06 of the width over the plate, as in the picture: at 0.045 the bead fell 0.64 of its own width, at 0.032 it falls 1.2). `letGo`: the share of the event at which it lets go (the
   * event's own instant, 1 beat of its 2; tests/family-ice-drip.test.ts holds it to the motion's line). After that it falls ever faster to the plate of ice (`onto`, the part it lands on, its top as the sleet reads it; the water where
   * there is none) over `fallShare` of what is left and sinks into it over the rest. `intoTip`: how far the hanging bead's top stands up into the icicle's point, a share of the bead's width.
   * `glass` (the lead's order of Dec 12, 2026, 2:37 PM MT, item 3; RAIN's stills): in the icicles' glass (rim 30, the reach of a thin rod) the ball stood as an empty white ring. The bead's own numbers of
   * the same glass: a quiet thin edge, sharp and whole, and a reach long enough to bend the plate and the sky into it, so it reads as a filled clear bead (SEEN, Desktop capture at 2816 wide, hung and
   * falling, 5:51 PM MT). Its one glint is the sun's by light(): at the showcase's dawn (10 minutes before sunrise) none shows.
   * `reachM` 4 (the lead's D692, Dec 12, 2026, 6:49 PM MT; the lab's cells at 0.15, 0.5, 4 and 30 m beside the picture's bead): at 0.5 the bead held the plate's grey bands, grey over grey; at 4 it is a darker
   * blue drop with the horizon's one bright band across its middle, nearer the picture's dark glossy drop (30 looked the same). OPEN: the picture's dark above and bright below, and its small hard light.
   * NOT YET: the film of water down each icicle and the small beads at every point (the kit's leading motion).
   */
  drip: { name: 'drip', icicle: 7, acrossShare: 0.032, letGo: 0.5, fallShare: 0.8, intoTip: 0.25, onto: 'ice-plate', glass: { rim: 14, rimThin: 3, reachM: 4, blur: 0, opacity: 1, glint: { gain: 400, tight: 80 } } },
} as const;

/**
 * `cold`'s crystal (kit/spec/MOTION.md 3.18; the lead's D300, item 3): one body of clear glass with six arms in the plane that faces the camera, as tall as the stage's box.
 * Each arm is a spine with twigs in pairs, every one a round finger with a small round point (D113: round meshes); a round hub holds their roots. Shares of an arm's length unless said.
 * Starting numbers, read by eye on the approved picture `Showcase Cold`.
 */
export const CRYSTAL = {
  /** The row of `parts/PARTS.json` this body is. */
  row: 'cold-crystal',
  arms: 6,
  /** The hub's radius: LESS than a spine's foot, so it only closes the middle and the arms meet in a small star with no ball (the lead's word of Dec 6, 2026, 5:48 PM MT; 0.085 was a dark ball, 0.046 still a dot in a dark ring). */
  hubShare: 0.02,
  /** An arm's spine: its radius at the hub and at its point, and the power its width falls by (1: straight sides). */
  // The lead's word of Dec 6, 2026, 7:00 PM MT ("it reads as white wire: bright outlines round empty leaves. The picture's arms are thick clear blades with a ridge and a body of their own. Thickness and a ridge before more twigs"):
  // the spine thicker (`footShare` 0.04 to 0.055, `tipShare` 0.01 to 0.014), so the sun's line down its ridge (`glass.glint`) lies in a body and not between two outlines.
  spine: { footShare: 0.055, tipShare: 0.014, taper: 0.6 },
  /** The twigs, a pair at each: [where on the arm, how long]. No twig is longer than its place on the arm is far from the hub, so no two arms' twigs cross. */
  // Longest about the arm's middle and stepping down toward the hub and toward the point, so an arm's outline is a long diamond (the lead's word of Dec 6, 2026, 5:48 PM MT; by eye beside the picture, 5:58 PM MT:
  // at one length they read as a feather; at 0.4 long and 60 degrees the twigs of two arms met and the outline was a hexagon).
  twigs: [[0.17, 0.07], [0.31, 0.2], [0.46, 0.33], [0.61, 0.26], [0.75, 0.15], [0.87, 0.06]],
  /** A twig, a blade of ice: its lean off the arm (degrees, outward); its widest radius as a share of its own length; its root's radius as a share of that; the power its swell is raised to (1: a sine); its point's radius. */
  // `rows`: where along it its rings stand. By eye (5:58 PM MT): a low `swell` and a blunt point make a bar of ice with nearly level sides; at swell 0.8 and wide 0.16 they were leaves, at wide 0.1 wisps.
  // The lead's word of 7:00 PM MT (thickness and a ridge): a blade is a bar with level sides, a neck where it leaves the arm and a pointed end: wider (`wideShare` 0.17 to 0.24), its neck narrower (`rootShare` 0.5 to 0.25), its sides
  // leveller (`swell` 0.3 to 0.1), its rings nearer its two ends (`rows`), so the sun's line runs down the middle of a body. Tried by eye on the close view beside the picture (7:41 to 7:52 PM MT): `wideShare` 0.28 with the old root and
  // swell were plump leaves, a fern; `rootShare` 0.85 with `swell` 0.12 tapered spikes; the glass at rim 12 thinned 2, blur 0.8, opacity 0.95 dark bodies; `depthShare` 0.45 or 1 no gain.
  twig: { deg: 50, wideShare: 0.24, rootShare: 0.25, swell: 0.1, tipShare: 0.016, rows: [0.12, 0.4, 0.7, 0.84] },
  /** The smaller twigs a longer twig carries, one pair: the twigs at least `from` long carry them; where on the twig; how long against it; their lean off it (degrees); steps round one and where its rings stand (fewer than a twig's: they are small). */
  sub: { from: 0.2, at: 0.45, longShare: 0.36, deg: 50, steps: 6, rows: [0.3, 0.65] },
  /** How deep the body is against how wide its fingers are (a plate of ice, not a rod). */
  depthShare: 0.7,
  /** Steps round a finger. */
  steps: 8,
  /** Arm spacings turned in one loop (kit/spec/MOTION.md 3.18: 60 degrees a loop). */
  turnsPerLoop: 1,
  /** Where the turn stands at the loop's start, in arm spacings: three quarters, so an arm is upright a quarter of the way through the loop (frame 600 is 2.5 bars of the 2 bar loop; the picture's crystal stands so). */
  startShare: 0.75,
  /**
   * The glass: bright on its rim (`rim` many times the glass's own lines, `rimThin` 1: not thinned), half of what is seen through it the sky's soft light (`blur`), less than whole so the sky is seen through it,
   * and the sun of light() mirrored down each finger's ridge (`glint`). Chosen by eye on the close view beside the approved picture (Dec 6, 2026, 5:20 PM MT): at rim 6 or 14 the body was hardly seen on the sky;
   * at glint 400 the ridges were white bars and the rims lost.
   */
  glass: { rim: 30, rimThin: 1, reachM: 0.06, blur: 0.5, opacity: 0.85, glint: { gain: 150, tight: 60 } },
} as const;

/**
 * The Sun page's sun on its arch (the stage's row `arch-sun`, kit/spec/SCREENS.md section 4; Brandon's order of Dec 11, 2026, by the lead at 1:13 PM MT: the missing parts first, each as a
 * first form that runs). A FIRST FORM, in place of the stand-in's flat yellow ball: the family's one built sun as Sunny wears it (`kind`), drawn at the stage's box, which sits at the share of
 * the day that has passed. `widthShare`: the sun from ray tip to ray tip over the box's width (read by eye on approved Desktop 07 Sun: the picture's sun is about 325 px tip to tip where the
 * stand-in's ball was 305); `at`: its middle off the box's middle, in shares of the box. NOT YET: the picture's deeper orange ball at dusk and its broken gold road on the water under it; the
 * sun does not dim or redden as it nears a foot; it is not seen through the arch's glass.
 * `waterCut` (the stage's line, Dec 12, 2026; the lead's row of 3:42 PM MT, kit/spec/MOTION.md 6.4 "the sun sinks or rises through the water line"): the row's dress is cut at the resting water by
 * the glass's own `waterCut`, as the arch it stands on is (src/world/stage/settings.ts, `ARCH.waterCut`): the sea is a picture and hides nothing, and the stage rests the sun under the line at night.
 */
export const ARCH_SUN = { row: 'arch-sun', kind: 'sunny', widthShare: 1.06, at: [0, 0, 0], waterCut: { levelM: 0, softPx: 1 } } as const;

/**
 * The thermometer's liquid on arrival (kit/spec/MOTION.md 3.17, the event `mercury.set`: "in the bar after arrival the liquid climbs from the bulb to its level over 2 beats, passes it by 3% and
 * settles in 1 beat"; 3.18: Cold's blue liquid "by the same rule"; the film's cue `closeups:mercury`, kit/spec/FILM.md). A FIRST FORM (Brandon's order of Dec 11, 2026, by the lead at 1:13 PM MT:
 * the missing parts first): the liquid stood at its level from the first frame and the event drew nothing. `event`: the runtime's name; `climbBeats` and `settleBeats`: the event's 3 beats;
 * `pastShare`: how far past its level the liquid runs. While a cue holds the event off (`waiting`) the liquid stands in the bulb. NOT YET: "a later change of temperature moves it over 2 beats
 * without the overshoot" (the stage gives one level); the liquid's top is flat, with no round head, and nothing clings to the tube behind it.
 */
export const MERCURY = { event: 'mercury.set', climbBeats: 2, settleBeats: 1, pastShare: 0.03 } as const;
/**
 * THE LIQUID'S TOP TREMBLES (kit/spec/MOTION.md, the icon parts' table, `thermo`: "Its top edge trembles by ±1% of the tube (start), once per 2 beats", medium "4 per loop", small "Not shown", reduced motion
 * "Still liquid"; 3.17, Hot's sculpture: "its top trembles ±0.5% of the tube's length"). Until Dec 12, 2026 the liquid stood dead still in the icons I31 and I32 and in Hot's and Cold's sculptures. The
 * liquid is not glass (rigid glass never stretches, MOTION 2.3; a liquid may): its one body is drawn a little taller or shorter about its own foot, so its top rides by the share and no mesh is made
 * for it. `perLoop`: the trembles a loop; `icon`, `kind`: the most the top leaves its level either way, as a share of the tube the level is counted on.
 */
export const THERMO_TREMBLE = { perLoop: 4, icon: 0.01, kind: 0.005 } as const;
