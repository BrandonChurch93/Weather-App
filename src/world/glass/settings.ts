// Named settings of the glass and the vapour inside it. A number the kit names by a config key is read from the config, never from here.

export const GLASS = {
  ior: 1.52, // kit/03-METHOD.md, 1. Glass, numbers
  waterIor: 1.333, // same
  wallShare: 0.04, // shell wall as a share of the lobe radius; same
  rimSplit: 0.006 / 0.52, // index spread 0.006 either side of 1.52, as a share of the bend; same
  absorbPerM: [9.0, 4.5, 3.0], // starting number: deeper tint on a longer path in glass
  reachM: 2.5, // starting number: how far behind the glass the leaving ray is landed on the picture
  singleReachM: 0.6, // starting number, single-surface route
  sunGlint: 0.9, sunGlintTight: 10, // starting numbers: the sun's glow as seen in the glass (a shaped light, METHOD, measured before, Glass)
  smoothK: 0.028, // starting number: how round a seam between lobes is
  meshDetail: 44, // starting number
  routes: ['full', 'single', 'light', 'three-transmission'],
  chosen: 'full',
};

// Lobes of the test cloud, read by eye off references/approved/showcases (Rain With a Rainbow):
// x, y, z of the centre and the radius, in metres before fitting to world.sculptureWidthM.
export const CLOUD_LOBES = [
  [-0.045, 0.468, -0.01, 0.128],
  [0.105, 0.438, -0.02, 0.102],
  [-0.2, 0.362, 0.0, 0.1],
  [0.205, 0.356, 0.0, 0.095],
  [-0.1, 0.348, 0.01, 0.116],
  [0.1, 0.346, 0.01, 0.114],
  [0.0, 0.372, 0.03, 0.124],
  [-0.03, 0.4, 0.055, 0.105],
];

export const VAPOUR = {
  shrink: 0.88, // balls 12% smaller than the lobes: kit/03-METHOD.md, 2
  steps: { desktop: 48, ipad: 32, iphone: 20, capture: 96 }, // same
  lightSteps: 6, // same
  hgForward: 0.8, hgBack: -0.3, // same
  levelSteps: { high: 1, medium: 0.75, low: 0.5 }, // starting numbers
  marchLenM: 0.34, sigmaPerM: 55, tileM: 0.12, // starting numbers; one tile a loop is 15 mm/s (MOTION 2.4: 10 to 20)
};
