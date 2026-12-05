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
  marchLenM: 0.34, sigmaPerM: 520, // starting numbers: the march's length from the inner wall, and how much light a metre of full vapour takes
  tileM: 0.12, // one tile of the fine read; 64 cells of 1.9 mm, the picture's finest thread

  // THE MASS. massMid and massHalf are shares of the sculpture's width, height and width (the middle of the mass and its
  // half size). The vapour is fullest at the middle (coverMid) and thins to coverEdge between massEdge (shares of the
  // half size), so the outer body is clear glass with a few torn veils. swirlTurn (radians at the middle) and swirlTight
  // turn the read place about the middle, more near it: the detail is drawn round into arms, as stirred smoke.
  massMid: [0.08, 0.35, 0.0], massHalf: [0.52, 0.5, 0.4], massEdge: [0.3, 1.1],
  coverMid: 1.0, coverEdge: 0.22,
  swirlTurn: 0.9, swirlTight: 2.4,
  wallSoftM: 0.03, // the vapour fades over this depth toward the hollow's wall: it never shows a hard edge (MOTION 2.4)

  // THE DENSITY (the Perlin-Worley way: a low body, eaten at its edges by finer reads).
  baseScale: 0.33, // the body's read: one tile is tileM / baseScale = 0.36 m, its rolls 0.09 m
  fineScale: 2.0, // the finest read: one tile 0.06 m
  erode: 0.8, // how deep the finer reads eat into the body's edge (0 none, 1 to its core)
  erodeWisp: 0.45, erodeThread: 0.35, erodeFine: 0.2, // the shares of the three finer reads: puffs, veils (the ridge of a read), fine grain
  soft: 1.4, // how far past the edge the vapour reaches full density, rising as the square: thin veils at the edge, dense cores
  coarseErode: 0.5, // the six steps toward the light read the body alone, eaten by this share of the mean erosion

  // THE FLOW. A divergence-free field (the ABC flow) moves the read place, in two sizes; it is what makes threads of blobs.
  // amp in tiles, waves per tile, and turns a loop: the field's own phase travels a WHOLE number of its waves a loop.
  // strokes: how many times in a row the place is carried by the field, each from where the last left it, so a
  // blob is wound round the field's own whirls into a curl and not only pushed aside.
  flow: [
    { amp: 0.2, waves: 0.55, turns: 1, strokes: 2 },
    { amp: 0.05, waves: 1.5, turns: -1, strokes: 1 },
  ],
  // THE DRIFT (MOTION 2.4: 10 to 20 mm/s). The read places travel a WHOLE number of their own tiles a loop (law M5):
  // the puffs rise one tile of 0.12 m in the loop's 8 s, 15 mm/s; the fine grain crosses two tiles of 0.06 m, 15 mm/s.
  riseTiles: 1, crossTiles: 2,

  // THE LIGHT. Only from light(). sunStepM: the first of the six steps toward the sun or moon (they reach 0.38 m, so
  // the side toward the light shades the side away from it). deepLight, deepReach: light scattered many times, as two further terms, each a share of
  // the one before and dying that much slower, so the deep vapour is not black. skyShade: the share of the sky's light
  // left in the deepest shade. sunGain, sunFloor: the sun's share by the phase rule and its floor at any angle.
  // skyGain with zenithShare, horizonShare, seaShare: the fill, the zenith from above and the sea's light from below.
  sunStepM: 0.02, deepLight: 0.03, deepReach: 0.3, skyShade: 0.55,
  sunGain: 0.95, sunFloor: 0.02, skyGain: 1.0, zenithShare: 20, horizonShare: 0.35, seaShare: 0.8,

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

  // Kept for the pipeline's present uniforms until the seam is joined; the march no longer reads them.
  wispLow: 0.28, wispHigh: 0.76, massCut: 0.5,
};

export function kindOf(name: string | undefined): VapourKind {
  return VAPOUR.kinds[name ?? VAPOUR.defaultKind] ?? VAPOUR.kinds[VAPOUR.defaultKind];
}
