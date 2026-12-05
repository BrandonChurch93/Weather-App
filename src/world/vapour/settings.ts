// The vapour inside the glass: its named numbers (kit/03-METHOD.md, part 2). This folder is the vapour's builder's.
// Source of every look number: approved Desktop 01 Now at full size (2816x1584; the cloud is x 898 to 1790, y 244 to 788).
// Seen there: ONE mass like stirred smoke, low and centre in the body, clear glass above and round it; rolls 100 to
// 200 px across (0.07 to 0.13 m) with threads down to 3 px (2 mm); warm cream on the sun's side, blue-grey away from it.

export type VapourKind = { dense: number; darkBase: number; fill: number; bright: number };

export const VAPOUR = {
  shrink: 0.76, // METHOD part 2 has the balls 12% smaller than the lobes; with the wall at 0.2 of the radius the hollow is 0.8, so the balls stand 4% inside the hollow
  steps: { desktop: 48, ipad: 32, iphone: 20, capture: 96 }, // METHOD part 2
  lightSteps: 6, // same
  levelSteps: { high: 1, medium: 0.75, low: 0.5 }, // starting numbers
  hgForward: 0.8, hgBack: -0.3, hgForwardShare: 0.75, // METHOD part 2; the share is a starting number
  marchLenM: 0.34, sigmaPerM: 130, // starting numbers: the march's length from the inner wall, and how much light a metre of full vapour takes
  tileM: 0.12, // one tile of the fine read; 64 cells of 1.9 mm, the picture's finest thread

  // THE MASS (static: it holds its place and shape through the loop; only its inside turns, MOTION 2.4).
  // massMid and massHalf make the sculpture's own box the unit cube: x and z in half widths, y in half heights, 0 at
  // the box's middle. The mass rests on the body's floor and stands up to a level, higher on the left (levelSlope a
  // unit of x), with a billowed top (levelBump, from one still low read) fading over levelBand either side; it is
  // thinner on the right (rightShare from rightFrom to rightTo), and thin veils (veil) climb above it to veilTop.
  massMid: [0.0, 0.5, 0.0], massHalf: [0.5, 0.5, 0.5],
  levelMid: 0.0, levelSlope: -0.3, levelBump: 0.9, levelBand: 0.3,
  rightShare: 1.0, rightFrom: 0.1, rightTo: 0.9,
  bodyMax: 0.52, // the body's fullest share: under 1, so the carried reads cut rolls and hollows all through it, not only at its edge
  veil: 0.36, veilTop: 0.95,
  wallSoftM: 0.03, // the vapour fades over this depth toward the hollow's wall: it never shows a hard edge (MOTION 2.4)

  // THE DENSITY (the Perlin-Worley way: a low body, eaten at its edges by finer reads that the flow carries).
  baseScale: 0.33, // the still read of the mass's top: one tile is tileM / baseScale = 0.36 m
  rollScale: 0.5, // the STILL read of the rolls: one tile is tileM / rollScale = 0.24 m, its rolls 0.03 to 0.12 m. They hold their place
  carryScale: 1.0, // the CARRIED read: one tile 0.12 m, its curls 0.015 to 0.06 m and threads finer. The flow winds them
  stillShare: 0.25, // the still rolls' share of what eats the body; the rest is carried. The large forms stay, their inside turns
  erode: 1.0, // how deep the reads eat into the body (0 none, 1 to its core)
  erodeWisp: 0.55, erodeThread: 0.45, // the shares of a read's two parts: puffs, and veils (the ridge of a read)
  soft: 1.0, // how far past the edge the vapour reaches full density, rising as the square: thin veils at the edge, dense cores
  coarseErode: 0.5, // the six steps toward the light read the body alone, eaten by this share of the mean erosion
  eatLow: 0.3, eatHigh: 0.7, // the blend of two carried reads is flatter than one read: its middle band is drawn out to the whole range

  // THE FLOW (MOTION 2.4: a stream that rolls slowly, rising in the middle and sinking along the walls, 10 to 20 mm/s).
  // A flow with no divergence, from two stream functions in the plane that faces the eye: two large rolls over the
  // whole body (rollMps at the middle, straight up) and a lattice of lobe-sized eddies (eddyMps; eddyWaves half
  // waves across the box's half width and half height: cells 0.12 m; eddyDepth turns their place with depth).
  // The carried reads are taken from where the flow brought them: the place is traced back along the flow over
  // backSteps steps. Two phases, half a loop apart, each from -loopSeconds / 2 to +loopSeconds / 2 of travel, are
  // blended so the weight is nothing where a phase starts again: the loop closes exactly (law M5, the Stream way).
  // phaseTurns is a WHOLE number of phase rounds a loop; phaseSpread shifts the phase by the still low read, so the
  // whole mass never breathes at once. loopSeconds is the live loop (2 bars of 4 s); the drawer may give its own.
  // Both phases read the ONE pattern, so with no flow nothing changes at all; the inside's turn returns each half loop.
  rollMps: 0.016, eddyMps: 0.012, eddyWaves: [2.5, 1.5], eddyDepth: 1.3,
  backSteps: 2, phaseTurns: 1, phaseSpread: 0.6, loopSeconds: 8,
  // THE GRAIN. Each ray's first step is offset by a fixed pattern of the pixel (a hash with its four neighbours' mean
  // taken away, so it has no low waves and no lines) moved on by jitterTurns WHOLE turns a loop: the same frame gives
  // the same pixels, the loop closes, and no frame's grain is the last one's.
  jitterSpread: 0.9, jitterTurns: 297,

  // THE LIGHT. Only from light(). sunStepM: the first of the six steps toward the sun or moon (they reach 0.38 m, so
  // the side toward the light shades the side away from it). deepLight, deepReach: light scattered many times, as two further terms, each a share of
  // the one before and dying that much slower, so the deep vapour is not black. skyShade: the share of the sky's light
  // left in the deepest shade. sunGain, sunFloor: the sun's share by the phase rule and its floor at any angle.
  // skyGain with zenithShare, horizonShare, seaShare: the fill, the zenith from above and the sea's light from below.
  // lightBend: the share by which the six steps toward the light are turned into the plane that faces the eye. DIFFERS
  // FROM THE PHYSICS, for the picture: the body is thin from front to back, so the true low sun behind it lights it
  // evenly from end to end; the picture's shade lies ALONG the body (cream on the sun's side, blue-grey away from it).
  // The sun's place, colour and the phase rule are untouched; only the path the shade is counted along is turned.
  lightBend: 0.85,
  sunStepM: 0.02, deepLight: 0.02, deepReach: 0.25, skyShade: 0.35,
  sunGain: 1.2, sunFloor: 0.02, skyGain: 1.0, zenithShare: 12, horizonShare: 0.35, seaShare: 0.8,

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
