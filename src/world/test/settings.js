// Named settings of the test world. A number here is one a kit file gives with no config key
// (the file and heading are cited), or a starting number of this unit. Numbers with a config key
// are read from config/showcase.json in heavy.js and never typed here.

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

export const MOTION = {
  S: 0.5, // time scale of `rainbow`: kit/spec/MOTION.md 2.1
  loopBars: 2, beatsPerBar: 4, // laws M4, M5
  hoverShare: 0.01, turnDeg: 2, // MOTION 2.4
  g: 9.81, // MOTION 2.2
  shutterS: 1 / 60, // kit/03-METHOD.md, Determinism: the path covered in 1/60 s
};

export const RAIN = {
  // kit/spec/MOTION.md 2.2, row 1.5 mm/h (the rate of `rainbow`, config kinds.rainbow.rateMmH)
  bornPerShownSecond: 98, crownShare: 0.12, tallShare: 0.008,
  areaM: [0.42, 0.2], // the oval under the cloud; same
  hangShownS: 0.6, // starting number: a bead swells before it lets go
  leanDegTimesMm: 18, // MOTION 3.6: 15 deg at 1.2 mm and 6 deg at 3 mm
  iphoneCount: 0.5, // MOTION 2.1, iPhone
  levelCount: { high: 1, medium: 1, low: 0.75 }, // starting numbers
};

export const RINGS = {
  speedMS: 0.26, // front speed, real: MOTION 2.2 (0.23 to 0.30)
  // per class (under 1.2 mm, 1.2 to 2 mm, 2 mm and over): crests, reach m, life real s, height m
  crests: [3, 4, 5.5], reachM: [0.05, 0.2, 0.5], lifeS: [1, 2, 3.2], heightM: [0.00012, 0.0003, 0.0008],
  crestGapM: 0.017, squareM: 2.0, // METHOD 3: the 2 m square
  sizePx: { desktop: 1024, ipad: 512, iphone: 512 },
};

export const CROWN = {
  lifeS: 0.11, // real: MOTION 2.2 (20 to 110 ms)
  lowR: [0.003, 0.0075], lowH: [0.003, 0.006], tallR: [0.01, 0.0175], tallH: [0.008, 0.015], // same
};

export const WATER = {
  // MOTION 2.2, row 4 to 12 mph: longest wave 0.40 m, 5 to 10 mm trough to crest
  trains: 8, longestM: 0.4, slopeAmp: 0.022, spreadDeg: [20, 35],
  mirrorScale: { desktop: 0.5, ipad: 0.5, iphone: 1 / 3 }, // METHOD 16
  deep: [0.003, 0.006, 0.02],
};

export const BOW = {
  planeBehindM: 0.15, bandShare: 0.18, // METHOD 8
  noRing: { radiusShare: 0.6, liftM: 0 }, ring: { radiusM: 0.26, liftM: 0.12 }, // MOTION 3.6
  bowAngleDeg: 42, edgeAngleRad: 0.62, // edge: starting number, where the circle leaves the glass
  strength: 0.42, landBoost: 0.25, shimmer: 0.08, // MOTION 3.6
};

// STAND-IN sky. The planned sky is the air model of kit/03-METHOD.md part 4 with the true sun.
// Until it exists the sun stands where kit/spec/DATA.md section 5 puts it at the moment.
export const SKY_STANDIN = {
  sunAzDeg: 294, sunAltDeg: 7.5, altDegPerMinute: -0.186,
  sunCol: [3.4, 1.55, 0.62], zenith: [0.004, 0.009, 0.05], mid: [0.01, 0.026, 0.13],
  horizonSun: [1.0, 0.33, 0.2], horizonFar: [0.035, 0.045, 0.15],
  cloudSun: [0.55, 0.17, 0.22], cloudFar: [0.02, 0.022, 0.07],
  zenithLight: [0.04, 0.06, 0.17], horizonLight: [0.14, 0.09, 0.15], seaUp: [0.012, 0.016, 0.04],
  exposure: 0.8,
};

export const GRADE = { contrast: 1.06, saturation: 1.08 }; // starting numbers, until the look lock

export const STAND_INS = [
  'sky: analytic dusk gradient with noise streaks, not the air model of METHOD part 4',
  'sun position: the DATA.md section 5 figure moved by a straight line of world time, not Astronomy Engine',
  'bow colours: six blended colours (the named fallback), not the baked strip of METHOD part 8',
  'bow strength: constant with shimmer, not rain met along the ray times sunlight',
  'wind waves: 8 trains summed in the shader, not the 64-wave spectrum texture',
  'crowns: one 16-segment band; no thrown beads, no jet',
  'noise: value and cell noise, not the Perlin-Worley recipe',
];
export const NOT_BUILT = [
  'light thrown on the water (caustic)', 'bloom', 'far softening (camera.farSoftPx)',
  'beads that run on the glass, seed bubbles', 'mist veil under the cloud', 'half-size vapour on iPad and iPhone',
  'the platforms and the hour ring (not part of the test scene)',
];
