// Named settings of the glass and the vapour inside it. A number the kit names by a config key is read from the config, never from here.

export const GLASS = {
  ior: 1.52, // kit/03-METHOD.md, 1. Glass, numbers
  waterIor: 1.333, // same
  wallShare: 0.04, // shell wall as a share of the lobe radius; same
  rimSplit: 0.006 / 0.52, // index spread 0.006 either side of 1.52, as a share of the bend; same
  absorbPerM: [9.0, 4.5, 3.0], // starting number: deeper tint on a longer path in glass
  reachM: 2.5, // starting number: how far behind the glass the leaving ray is landed on the picture
  singleReachM: 0.6, // starting number, single-surface route
  sunCore: 9.0, sunCoreTight: 120, // starting numbers: the sun's own small bright image in the glass, the cast highlight
  rimGuide: 0.8, // starting number, a stand-in: the share of the sun's glow let out at the rim by the wall
  innerMirror: 1.0, mirrorGain: 1.7, // mirrorGain, starting number: the sky is brighter in the glass's mirror than the stand-in sky is drawn
  // starting number: the share of the inner wall's mirror that is drawn (1 is the plain Fresnel figure)
  sunGlint: 1.9, sunGlintTight: 5, // starting numbers: the sun's glow as seen in the glass (a shaped light, METHOD, measured before, Glass)
  normalStepM: 0.0006, // starting number: the step the surface's slope is read over, well under a seam's width
  fitToleranceM: 0.0004, fitPasses: 3, // starting numbers: the mesh is fitted to the seen box again while it misses by more than this
  smoothK: 0.012, // starting number: how round a seam between lobes is
  meshDetail: 44, // starting number
  routes: ['full', 'single', 'light', 'three-transmission'],
  chosen: 'full',
};

// Lobes of the test cloud, read by eye off references/approved/showcases (Rain With a Rainbow):
// x, y, z of the centre and the radius, in metres before fitting to world.sculptureWidthM.
export const CLOUD_LOBES = [
  // a back row and a front row, so the front lobes stand out of the body and the seams between lobes face the eye
  [-0.05, 0.47, -0.035, 0.126],
  [0.11, 0.435, -0.035, 0.098],
  [-0.215, 0.35, -0.01, 0.085],
  [0.218, 0.345, -0.01, 0.082],
  [-0.115, 0.335, 0.03, 0.1],
  [0.115, 0.335, 0.025, 0.098],
  [0.0, 0.36, 0.05, 0.118],
  [-0.03, 0.4, -0.02, 0.11],
];

export const VAPOUR = {
  shrink: 0.88, // balls 12% smaller than the lobes: kit/03-METHOD.md, 2
  steps: { desktop: 48, ipad: 32, iphone: 20, capture: 96 }, // same
  lightSteps: 6, // same
  wispLow: 0.42, wispHigh: 0.68, // starting numbers: where the noise turns from clear air to vapour
  deepLight: 0.1, deepReach: 0.22, // starting numbers: light scattered many times still reaches the deep vapour (a share, and how much slower it dies)
  sunGain: 0.62, sunFloor: 0.3, skyGain: 0.66, // starting numbers: the sun's and the sky's share in the vapour's light
  hgForward: 0.8, hgBack: -0.3, // same
  levelSteps: { high: 1, medium: 0.75, low: 0.5 }, // starting numbers
  marchLenM: 0.34, sigmaPerM: 80, tileM: 0.12, // starting numbers; one tile a loop is 15 mm/s (MOTION 2.4: 10 to 20)
};
