// The vapour inside the glass: its named numbers (kit/03-METHOD.md, part 2). This folder is the vapour's builder's.
// Source of every look number: approved Desktop 01 Now at full size (2816x1584; the cloud is x 898 to 1790, y 244 to 788).
// Seen there: ONE mass like stirred smoke, low and centre in the body, clear glass above and round it; rolls 100 to
// 200 px across (0.07 to 0.13 m) with threads down to 3 px (2 mm); warm cream on the sun's side, blue-grey away from it.

export type VapourKind = { dense: number; darkBase: number; fill: number; bright: number };

const FLOW_LOBES: number[][] = [[-0.03, -0.3, 0.3, 0.26, 0.0172], [-0.15, 0.3, 0.2, 0.17, 0.0125]];
const FLOW_WALLS: number[][] = [];

export const VAPOUR = {
  // shrink (ruling D182, ONE BODY): the balls the vapour is bounded by, as a share of the lobes'. 0.76 stood for a wall
  // of 0.2 of the radius; the glass's wall is 0.010 m, a tenth of a lobe, so at 0.76 each ball's vapour stood alone in
  // its lobe with a gap at every wall (MEASURED: the vapour alone, no glass, was separate round clumps). At 0.9 the
  // balls are the hollow's own and their union is one body through the lobes.
  // ITS PRICE (MEASURED in piece 14 on main `acc4b73`, lab/glass/pass-times.mjs 1408x768, the big cloud's row, the
  // capture path): 1,816 and 1,837 ms at 0.9 against 1,394 ms with this number alone back at 0.76: every ray's stretch
  // inside the larger balls is longer. What the eye has for it: one body, no gap at a wall.
  shrink: 0.9,
  steps: { desktop: 48, ipad: 32, iphone: 20, capture: 96 }, // METHOD part 2
  lightSteps: 6, // same
  // HALF SIZE (METHOD part 2 and 16: iPad and iPhone march at half size, enlarged with care for edges). halfSize: the
  // share of the frame's size the march is drawn at; liftDepthM: in the enlarging, a half-size pixel whose start on
  // the inner wall lies this much nearer or farther than the full-size pixel's own counts e times less.
  // Desktop marches at half size too from piece 12 (ruling D168; the world's route with VAPOUR_HALF): the short steps
  // through the veil that take the single dots off the wisps are paid by it. A capture stays at full size.
  halfSize: { desktop: 0.5, ipad: 0.5, iphone: 0.5, capture: 1 }, liftDepthM: 0.01,
  // THE MARCH'S COST. boundPad: the lobes' balls are taken this many smooth-join widths larger when the ray's stretch
  // inside them is found (the join bulges past the balls). lightHoldM: 0.03 finds the shade toward the light at every
  // step (METHOD part 2); above 0 the six steps are taken once and held for this length of the ray. stopLight: the
  // march stops when less than this share of the light comes through.
  boundPad: 1, lightHoldM: 0.022, stopLight: 0.07,
  // longStepM, thinRamp, thickRamp: outside the hollow, and where the CARRIED body's share (after its ramp) is under
  // thinRamp in both phases, a step is longStepM long where the steps are shorter than that, and counts for that
  // length: 3 steps of capture's 96, 1.5 of desktop's 48, iPad's own step. From thinRamp up to thickRamp the step
  // shortens evenly to the march's own (ruling D136 item 4: the veils and the thin right are smooth, by veilEven and
  // veilSoft, so they need no short steps; the thick body, where the threads are, keeps every step).
  longStepM: 0.0105, thinRamp: 0.05, thickRamp: 0.45,
  // thinRampHalf, thickRampHalf: the same two where the march is drawn at half size (the drawer of the small target
  // defines VAPOUR_HALF in the text): the long step ends as soon as there is any body, so the veil is marched in
  // short steps and the wisps' edges lose their dither. Paid for by the half size. At full size nothing reads them.
  thinRampHalf: 0.03, thickRampHalf: 0.031,
  levelSteps: { high: 1, medium: 0.75, low: 0.5 }, // starting numbers
  hgForward: 0.8, hgBack: -0.3, hgForwardShare: 0.75, // METHOD part 2; the share is a starting number
  marchLenM: 0.34, sigmaPerM: 260, // starting numbers: the march's length from the inner wall, and how much light a metre of full vapour takes
  tileM: 0.12, // one tile of the fine read; 64 cells of 1.9 mm, the picture's finest thread

  // THE MASS (static: it holds its place and shape through the loop; only its inside turns, MOTION 2.4).
  // massMid and massHalf make the sculpture's own box the unit cube: x and z in half widths, y in half heights, 0 at
  // the box's middle. The mass rests on the body's floor and stands up to a level, higher on the left (levelSlope a
  // unit of x), with a billowed top (levelBump, from one still low read) fading over levelBand either side; it is
  // thinner on the right (rightShare from rightFrom to rightTo), and thin veils (veil) climb above it to veilTop.
  massMid: [0.0, 0.5, 0.0], massHalf: [0.5, 0.5, 0.5],
  levelMid: 0.15, levelSlope: 0.05, levelBump: 0.4, levelBand: 0.25,
  rightShare: 1.4, rightFrom: -0.6, rightTo: 0.3,
  // leftShare (piece 15): the mass and its veil thin to this share from leftFrom out to leftTo: the picture's end lobe
  // on the left is clear glass with wisps (its lower left quarter is vapour on about three quarters; ours stood at 90%).
  leftShare: 0.8, leftFrom: -0.5, leftTo: -0.9,
  // THE PUFFS (piece 16, ruling D219): the mass is made of round lumps, not of threads cut from one sheet. Each is
  // [x, y, z, radius]: its middle in the sculpture's own box (-1 to 1; x and z in half widths, y in half heights) and
  // its radius in half widths; it is a ball made round on the picture. The picture's puffs: 6 over 30 px, median
  // 103 px across (0.23 of a half width), largest 185 px (MEASURED, lab/vapour/puff-measure.py). puffEdge: a puff is
  // full to 1 - puffEdge of its radius and gone at 1 + puffEdge. puffFloor: the body's share between puffs (the
  // creases between them are thin smoke, not clear glass). puffDepth: how much a step in depth counts beside a step
  // across (under 1: a puff is deeper than it is wide, so the one behind fills the gap between two in front).
  // puffSize: every radius times this, so the whole set is made larger or smaller by one number.
  puffs: [
    [-0.78, -0.55, 0.05, 0.2], [-0.5, -0.58, -0.1, 0.22], [-0.2, -0.55, 0.12, 0.24], [0.08, -0.58, -0.08, 0.22], [0.34, -0.5, 0.1, 0.18],
    [-0.62, -0.1, -0.1, 0.19], [-0.34, -0.08, 0.1, 0.22], [-0.05, -0.1, -0.12, 0.24], [0.22, -0.12, 0.08, 0.17],
    [-0.3, 0.28, -0.05, 0.15], [-0.08, 0.3, 0.08, 0.2], [-0.1, 0.55, 0.0, 0.13],
  ],
  puffEdge: 0.4, puffFloor: 0.35, puffDepth: 0.3, puffSize: 0.8,
  floorMore: 0.2, // the body is this much fuller at the floor than at its level: densest low
  bodyMax: 0.55, // the body's fullest share: under 1, so the carried reads cut rolls and hollows all through it, not only at its edge
  veil: 0.27, veilTop: 0.74,
  // veilLean (piece 15, ruling D207 iii): the veil's top stands this much higher a unit of x, so it ends lower on the
  // left: the picture's upper left lobe is clear glass above its puff, and its upper right holds thin smoke.
  veilLean: 0.2,
  // THE MOUND (piece 15, the same ruling): the level stands moundHigh higher at moundX, falling off as a bell
  // moundWide wide: the picture's body rises as one tall puff into the upper lobe (it reaches the box's top fifth at
  // x -0.38 to 0.11, MEASURED on the picture), where a level billowed alone left only veil.
  moundX: -0.1, moundWide: 0.16, moundHigh: 0.25,
  // topHold (piece 15, item 4): the body's edge is carried in full below the first height and not at all above the
  // second (the box's unit, 0 its middle, 1 its top): the mass's top holds its place through the loop (MOTION 2.4:
  // the mass holds its place and only its inside turns), so the top fifth's cover does not come and go.
  topHold: [0.3, 0.55],
  wallSoftM: 0.03, // the vapour fades over this depth toward the hollow's wall: it never shows a hard edge (MOTION 2.4)

  // THE DENSITY (the Perlin-Worley way: a low body, eaten by finer reads). The body AND what eats it are read at the
  // place the flow brought them from, so the mass's own edge rolls and the reads are wound into curled filaments.
  baseScale: 0.33, // the still read of the mass's top: one tile is tileM / baseScale = 0.36 m. It alone is not carried: the mass holds its place
  depthStretch: 1.5, // the carried read is drawn out this many times along the eye's way: its sheets stand edge on to the eye, so filaments stay sharp and the march does not step over them. 1.5 in piece 9 (2 in piece 8 read as strands; 1 left the march stepping over the sheets)
  carryScale: 0.3, // the carried read: one tile 0.2 m; its puffs (G) 6 to 25 mm, its threads (B) 12 to 50 mm before the winding thins them
  coreKeep: 0.85, // how much of the gaps the body's own fullness holds off (0: the core is opened like the edge; 1: a full core has no gap)
  erodeWisp: 0.5, erodeThread: 0.5, // the shares of the read's two parts: the puffs, and the gaps between the threads
  soft: 0.6, // the body is full from this share up and thins below it as the square: thin veils at its edge
  coarseErode: 0.5, // the six steps toward the light read the still body alone, with this share of the gaps and the fine read at its mean
  eatLow: 0.33, eatHigh: 0.5, // the read's middle band is drawn out to the whole range
  // veilSoft: where the body is thin that band is this much wider at each end (in full at no body, not at all from
  // `soft` up), so the veil is cut softly. A hard cut left islands of vapour in the veil thinner than one step of the
  // march: a ray caught one with a step or with none, and the wisp's edge showed as dots (the stipple).
  veilSoft: 0.6,
  // veilEven: where the body is thin the fine read is drawn toward its mean by this share (in full at no body, not at
  // all from soft up). A thin wisp is crossed by a few steps only, and the fine read's 1.9 mm cells between those few
  // steps showed as dots on the wisp's edge (ruling D130); the thick body's many steps even them out by themselves.
  veilEven: 1.0,
  // emptyBelow: a place thinner than this is empty air and costs no light steps. The cover counts only what stands
  // above it, so it begins at nothing and not at a jump: near the sun a step's jump of half a hundredth showed as a
  // dot on a wisp's edge (ruling D130).
  emptyBelow: 0.002,
  // veilRight: the share of the body's thinning to the right that the veil takes too (1: thinned as the body is; 0:
  // the veil stands as full on the right as on the left). The upper right's own wisps are the veil's.
  veilRight: 1.0,
  // veilFoot: the veil fades from the body's level or from this height, whichever is higher. On the right the body's
  // level is low, and a veil that faded from there was gone before the upper right, which the picture fills with thin
  // grey-lavender smoke (ruling D130).
  veilFoot: -0.1,
  // THE FILAMENTS (ruling D92: a slow, smooth, THIN body, seen through, with fine bright filaments on it). The body
  // carries a thin haze everywhere and, along the thin lines of a second, finer carried read (the threads, B, at
  // fineScale: one tile 0.27 m, 64 cells of 4.2 mm), filaments filGain times as full. The fine read is drawn out
  // fineStretch times along the eye's way, so its sheets stand edge on and show as lines 2 to 4 px wide (4 in piece 8,
  // which the lead's eye read as fanned brush strokes; ruling D136 item 1). Piece 9: fineScale 0.45 (one tile 0.27 m,
  // cells of 4.2 mm, wider than a march step, so the march no longer steps over them and they need little stretch),
  // fineStretch 2, filGain 0.22 with haze 0.035: soft billows in place of thin parallel lines. The larger
  // carried read opens gaps through all of it (gapDepth). fineMean: the fine read's mean share, as the six steps
  // toward the light count it (MEASURED on the texture: 0.190 for 0.35 to 0.9; 0.104 for 0.5 to 0.9).
  fineScale: 0.45, fineStretch: 2, filLow: 0.35, filHigh: 0.9, haze: 0.04, filGain: 0.25, gapDepth: 1.0, fineMean: 0.19,

  // THE FLOW (MOTION 2.4: a stream that rolls slowly, rising in the middle and sinking along the walls, 10 to 20 mm/s).
  // rolls: each is [middle x, middle y (the sculpture's own box, -1 to 1), radius (in half widths), speed at that
  // radius (m/s; + turns against the clock)]. Each roll turns about its own middle, fastest at its radius and dying
  // outside it: a flow with no divergence. The first two are the large ones: up the middle, down the walls; the
  // rest are the lobes' own eddies. A place is carried back through each roll in turn (each turn is exact; the
  // chain stands for their sum). windSeconds: how long the flow has already wound what it carries when a phase is
  // at its middle (the still winding that makes the curls). Two phases, half a loop apart, each from
  // windSeconds - loopSeconds / 2 to windSeconds + loopSeconds / 2, are blended so the weight is nothing where a
  // phase starts again: the loop closes exactly (law M5, the Stream way). phaseTurns is a WHOLE number of phase
  // rounds a loop; phaseSpread shifts the phase by the still low read, so the whole mass never breathes at once.
  // Both phases read the ONE pattern, so with no flow nothing changes at all; the inside's turn returns each half
  // loop. loopSeconds is the live loop (2 bars of 4 s); the drawer may give its own.
  // PIECE 15 (ruling D207 a): the flow is MOTION 2.4's in the large lobes. flowLobes: each is [the pair's middle
  // line x, the pair's height y (the sculpture's own box, -1 to 1), the pair's half gap, each roll's radius (both in
  // half widths), the speed at that radius (m/s)]. In each pair the roll left of the middle line turns against the
  // clock and the one right of it with the clock, so the flow RISES on the middle line and SINKS outside the pair,
  // toward the walls. The three largest lobes (front centre, the one behind it, the upper one) stand nearly on one
  // middle line, so they share two pairs, one above the other: a lower one across the front row, a smaller one in the
  // upper lobe. TRIED AND LEFT (MEASURED, piece 15): a pair to each front lobe small enough for the lobes' spacing
  // (radius 0.1 and under) met the same bar but turned its patches in place: the drawn travel fell to 2.2 mm/s.
  // flowWalls: further single rolls, [x, y, radius, speed]; none stands. rolls is made from these and nothing else.
  flowLobes: FLOW_LOBES,
  // flowHeights: the test's five heights on a middle line are this far apart (the box's half heights; 0.15 is 41 px
  // on the Desktop picture). flowWallX: where the test reads the outer walls (the hollow's own wall stands near 0.95).
  // flowLines: the middle lines the test reads, [x, y] of the three largest lobes' middles (the fit's lobes of
  // radius 0.18 of the box's width and over: the front centre, the one behind it, the upper one).
  flowLines: [[0.0, -0.31], [-0.1, -0.09], [-0.17, 0.3]],
  flowHeights: 0.15, flowWallX: 0.86,
  flowWalls: FLOW_WALLS,
  rolls: [...FLOW_LOBES.flatMap(([x, y, d, r, v]) => [[x - d, y, r, v], [x + d, y, r, -v]]), ...FLOW_WALLS],
  windSeconds: 4,
  // THE EDDIES (ruling D115). The place every carried read is taken at is bent by standing eddies at two sizes; the
  // rolls above are the third and largest. eddyLargeM: the bend, in metres, from the still low read's other three
  // parts (one tile 0.36 m). eddySmallM, eddyScale: a second, finer bend from one more read of the same texture (one
  // tile tileM / eddyScale). The carried pattern passes through the bends, so its threads are curled where it goes
  // and the mass's edge is lumped; the bends stand still, so the loop closes as before.
  // eddySmallM 0 (piece 10): the round eddies below took the small bend's read; at 0 the read is not in the text.
  eddyLargeM: 0.045, eddySmallM: 0.0, eddyScale: 0.9,
  // The round eddies (ruling D146): one mid-size read that curls. The place a read is taken at is turned about the
  // middle of its own cell of a lattice curlM metres wide: by up to curlTurns turns either way at the middle (which way
  // and how far is the one read, taken at the cell's own place), falling to nothing at curlReach cells from it; the
  // middle strays by up to curlStray / 2 cells so the lattice does not show. curlReach + curlStray / 2 stays at or
  // under 0.5, so a cell's turn ends inside the cell. FITTED by eye on the close look.
  curlM: 0.09, curlTurns: 1.8, curlReach: 0.38, curlStray: 0.24,
  bumpCarry: 0.15, // the share of the level's billows (levelBump) taken from the carried read, so the mass's top travels with the body it belongs to (ruling D136 item 5); the rest stands still
  shadeCarry: 1.0, // the share of the body's carrying the shade follows: the six steps toward the light read the body where the flow has brought it (the two phases' weighted mean), so light and shade travel with the body they lie on (ruling D136 item 5)
  bodyCarry: 0.15, // the share of that carrying the body's own edge follows (0: the mass stands still and only its inside turns; 1: the mass is wound whole)
  phaseTurns: 1, phaseSpread: 0.6, loopSeconds: 8,
  // THE GRAIN. Each ray's first step is offset by a fixed pattern of the pixel (a hash with its four neighbours' mean
  // taken away, so it has no low waves and no lines) moved on by jitterTurns WHOLE turns a loop: the same frame gives
  // the same pixels, the loop closes, and no frame's grain is the last one's.
  // blueTile: the side of the blue-noise tile (./noise.ts) the offset is read from where the drawer has joined the
  // vapour's own uniforms; without them the hash stands in.
  jitterSpread: 0.9, jitterTurns: 297, blueTile: 64,

  // THE LIGHT. Only from light(). sunStepM: the first of the six steps toward the sun or moon (they reach 0.38 m, so
  // the side toward the light shades the side away from it). deepLight, deepReach: light scattered many times, as two further terms, each a share of
  // the one before and dying that much slower, so the deep vapour is not black. skyShade: the share of the sky's light
  // left in the deepest shade. sunGain, sunFloor: the sun's share by the phase rule and its floor at any angle.
  // skyGain with zenithShare, horizonShare, seaShare: the fill, the zenith from above and the sea's light from below.
  // lightBend: the share by which the six steps toward the light are turned into the plane that faces the eye. DIFFERS
  // FROM THE PHYSICS, for the picture: the body is thin from front to back, so the true low sun behind it lights it
  // evenly from end to end; the picture's shade lies ALONG the body (cream on the sun's side, blue-grey away from it).
  // The sun's place, colour and the phase rule are untouched; only the path the shade is counted along is turned.
  // lightLevel: the share of that path's rise taken out, so the shade is counted ALONG the body, from the sun's side
  // to the far side, and not up through the low mass's top (where every place found open air a few centimetres up
  // and the whole body stood evenly lit). DIFFERS FROM THE PHYSICS the same way, and for the same picture.
  // lightLevel 0.8 stands for: four fifths of the sun's climb left out of the way the shade is counted, a NAMED
  // DEPARTURE from the physics (ruling D130), so the body is cream at the sun's end and grey-lavender at the far end.
  lightBend: 0.85, lightLevel: 0.8,
  sunStepM: 0.02, deepLight: 0.04, deepReach: 0.25, skyShade: 0.06, shadeDepth: 0.3, foldShade: 2.2, threadLift: 0.85, threadLow: 0.7, threadHigh: 0.9, // threadLift: FITTED, the share of a fold's shade lifted along the carried read's thin threads (B over threadLow to threadHigh): bright filaments through the folds
  // foldShade: FITTED, a further depth of shade in the gaps (where the larger carried read eats). 3.0 on the thick body of piece 3; 0.6 on the thin one, where the gaps are dark by being empty
  // shadeDepth: FITTED, how much deeper the mass's own shadow counts than its cover: 5 on the thin body, so the side away from the light is in shade though the body is seen through
 
  // coverShade: FITTED. Where strands lie one behind another along the eye's way, each is lit less by this share of
  // the cover already passed, so merged strands do not add up to white (the core).
  coverShade: 0.6,
  // shadeMean: the long shade's mean density (ruling D146). The sun's light at a place is cut by the length of the
  // way toward the sun inside the lobes' own balls, times this, times sigma: the lit end's shadow lies across the
  // whole body, and mass far from the sun is lit by the sky alone. The body is not even: its core is denser than
  // its lit rim, so the mean grows with the length: by (length / shadeLenM) to the power shadeBow (at shadeLenM the
  // mean is shadeMean itself). So the lit end stays lit, the middle is half shaded and the far end is in full
  // shadow. FITTED on the thirds.
  shadeMean: 0.02, shadeLenM: 0.39, shadeBow: 4,
  // shadeGlow: the share of the sun's light left in the deepest of the long shade (light scattered round the body),
  // so the shaded side of the lit puffs is the same smoke, dark and warm, not blue. shadeSkip: where the long shade's
  // depth is over this (the sun under 3%) the six steps toward the light are not taken; the place counts as shaded
  // by shadeSkipDepth (a depth in the six steps' own unit, deep enough that nothing of the sun is left).
  shadeGlow: 0.03, shadeSkip: 4.5, shadeSkipDepth: 0.05,
  // The sky's light reaches a place as the sun's does, or from above: skyTop is the share it has at the top of the
  // mass's box whatever the shade, falling to none between the heights skyToH and skyFromH (shares of the box's
  // height, 0 the foot, 1 the top). So the top of the shaded mass is lit blue-grey and its foot is dark.
  // sunTop: the sun's own share there (it grazes the top of the mass), so the top is grey, not blue. skyBow: the
  // sky's reach is the sun's to this power, so the sky's blue leaves the body sooner than the sun does.
  skyTop: 0.52, skyFromH: 0.45, skyToH: 0.8, sunTop: 0.11, skyBow: 0.9,
  // skyBody: the body's own share of skyGain. The glass's milk reads skyGain too (glass/shaders.ts), so a sky strong
  // enough to turn the lit side pink washed the whole glass blue: skyGain is now set by the glass on the right, and
  // the body's sky is skyGain * skyBody.
  skyBody: 1.25,
  // The creases (ruling D156): dark lines a few px wide between the lit ridges. Where the fine read's fourth part
  // crosses creaseAt, within creaseWide either side, the light (sun and sky) is cut by creaseDepth; only where the
  // body is thick. The lines are the fine read's own contours, so they curl and travel with it. No new read.
  // fineFlat: the fine read (the threads and the creases) is taken where the ray meets the mass's middle plane, by
  // this share (1: every step of a ray reads one place, so the marks are drawn sharp; 0: each step reads its own).
  // shadeRoughM: the long shade's length is moved by up to half this by the carried read's low part, so the shadow's
  // edge follows the billows.
  // carryFlat: the same share for the carried read (the lanes the body is eaten along).
  creaseDepth: 1.0, creaseWide: 0.2, creaseAt: 0.5, fineFlat: 1.0, carryFlat: 0.8, shadeRoughM: 0.3,
  // shadeFlat: the share by which the place the long shade is measured from is brought along the ray to the mass's
  // middle plane (1: the shadow's edge is one line on the picture; 0: lit sheets in front of shade, dots at their rim).
  // shadeGraze: a way toward the light that only grazes a ball counts by how deep it cuts it: in full once the half
  // chord squared is this share of the ball's radius squared (0: a hit is a hit, and a ball's rim rules a line).
  shadeFlat: 0.0, shadeGraze: 0.25,
  // shadeOne (ruling D182): 1, the long shade's way is measured through ONE smooth body, the mass's own ellipsoid
  // (the box's, shadeBody times as large), not ball by ball: no ball's rim lies on it, so the shade has no jump in
  // depth and grades from the sun's side to the far side with no dots. 0: ball by ball, as pieces 11 and 12 had it.
  // PIECE 13's FIT with it (ruling D182, on the sixteenth join's glass, `fd0befc`): the dots at the shaded edge were the
  // six steps' shade (shadeDepth 2: a lit skin thinner than a step), MEASURED by setting it to 0 alone; it stands at
  // 0.3 and the grade is the long shade's (shadeLenM 0.36, shadeBow 3, shadeRoughM 0.3, shadeSkip 4.5 so the skip
  // leaves no cut). With the one body the fill was set again: levelMid 0.15, levelSlope 0.05, rightShare 1.4, veil
  // 0.255 to veilTop 0.95, coreKeep 0.6, creaseWide 0.15; the light: sunGain 10.6, skyBody 1.2, skyShade 0.06.
  shadeOne: 1, shadeBody: 1.15,
  // PIECE 14's FIT (ruling D196, on the seventeenth join's glass, `acc4b73`). MEASURED by lab/vapour/direction-measure.py:
  // the picture's grain is locally more of one direction than piece 13's was (local coherence 0.46 against 0.30 to
  // 0.33) and turns over the body: long threads swept round a few large curls, where ours was a mottle with upright
  // strands where the two large rolls met. So the rolls are smaller and more (the picture's curls are 100 to 150 px
  // across: the two large ones 0.2 half widths, a third and fourth in the body's middle), and they have wound what
  // they carry for longer (windSeconds 5), so the threads follow them. The body is smoother smoke with fewer hard
  // filaments (haze 0.06, filGain 0.1), its gaps a little more open (coreKeep 0.5), its creases softer by the lead's
  // ruling (creaseDepth 0.8, creaseWide 0.2). The mass's edge and top keep their place while the inside winds
  // (bodyCarry 0.15, bumpCarry 0.15, veil 0.285, sunTop 0.11). CREAM, NOT TAN: the tan was the thin, half-shaded vapour
  // lit by the sun alone; the sky now reaches a little further into the shade than the sun (skyBow 0.9, skyBody 1.25)
  // under a lower sun (sunGain 9.8), and the lit side holds further across before it falls (shadeLenM 0.39, shadeBow 4).
  // sunGain 11.7, skyGain 0.3 (left at 0.3 until the world's own milk setting reaches this tree, ruling D168; the
  // body's sky is skyGain times skyBody), zenithShare 300: FITTED in piece 12 on the world's glass of agent/world
  // 20ec927 (the pale sheets gone), with the long shade above. On that glass the lit left read too green and too blue
  // on a box clear of the glass's lights; less sky on the lit side (skyBody 2) and a lower sun brought it nearer. MEASURED on piece 9's tree, each of its refit's five numbers alone set back: sunGain 21 was the tan
  // (the lit left's green over red 0.889, the picture's 0.863, and 0.863 again at 12.3; the right third's red 68
  // and 60); the sky's gain was second (blue over red 0.783 to 0.798, the picture's 0.798); the rest moved nothing.
  // With the long shade the sun no longer reaches the right, so the shaded sky (skyShade) is set by the middle and right thirds.
  sunGain: 9.8, sunFloor: 0.02, skyGain: 0.3, zenithShare: 300, horizonShare: 0.05, seaShare: 0.4,

  // BY KIND (METHOD part 2: thin and bright for fair weather, three times as dense with a dark base for thunderstorm).
  // dense: times sigmaPerM. darkBase: the share of the fill taken away at the mass's foot. fill: times the cover.
  // bright: times the light. Only `rainbow` is set against a picture; the others are starting numbers.
  kinds: {
    rainbow: { dense: 1, darkBase: 0.25, fill: 1, bright: 1 },
    fair: { dense: 0.6, darkBase: 0, fill: 0.7, bright: 1.15 },
    cloudy: { dense: 1.4, darkBase: 0.35, fill: 1.15, bright: 0.9 },
    rain: { dense: 1.6, darkBase: 0.45, fill: 1.1, bright: 0.85 },
    heavy_rain: { dense: 2.2, darkBase: 0.6, fill: 1.2, bright: 0.7 },
    thunderstorm: { dense: 3, darkBase: 0.8, fill: 1.25, bright: 0.6 },
  } as Record<string, VapourKind>,
  defaultKind: 'rainbow',

  // THE NOISE: one tiling 64x64x64 texture of four channels, made at load from the seed (./noise.ts).
  noise: { size: 64, bodyPeriods: [4, 8, 16], wispPeriods: [8, 16, 32], threadPeriods: [4, 8, 16], grainPeriods: [8, 16, 32] },

};

export function kindOf(name: string | undefined): VapourKind {
  return VAPOUR.kinds[name ?? VAPOUR.defaultKind] ?? VAPOUR.kinds[VAPOUR.defaultKind];
}
