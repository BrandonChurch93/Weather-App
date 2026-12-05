// The vapour inside the glass: its named numbers. Moved here whole from ../glass/settings.ts (lead's ruling, 2:51 AM MT);
// this folder is the vapour's builder's.
export const VAPOUR = {
  shrink: 0.76, // METHOD part 2 has the balls 12% smaller than the lobes; with the wall at 0.2 of the radius the hollow is 0.8, so the balls stand 4% inside the hollow
  steps: { desktop: 48, ipad: 32, iphone: 20, capture: 96 }, // same
  lightSteps: 6, // same
  wispLow: 0.28, wispHigh: 0.76, // starting numbers: where the noise turns from clear air to vapour
  sunStepM: 0.012, skyShade: 0.38, // starting numbers: the first of the six steps toward the sun (they reach 0.23 m, so one lobe shades the next), and the share of the sky's light left in the deep shade
  // The vapour is one mass (lead's ruling D51). Source: approved Desktop 01 at full size, by eye and by a count of bright
  // pixels of low colour: the mass runs from 7% to 85% of the sculpture's width and from 24% to 96% of its height down
  // from the top; it fills about 95% of the front lobe's width, 80% of the left lobe's, the lower 40% of the top lobe
  // and about a fifth of the right lobes. massMid and massHalf are shares of the sculpture's width, height and width;
  // massCut is how far the noise is pushed down outside it, between massEdge (shares of the mass's own half size);
  // swirlTurn (radians at the middle) and swirlTight are starting numbers.
  massMid: [-0.03, 0.38, 0.0], massHalf: [0.46, 0.44, 0.4], massCut: 0.5, massEdge: [0.85, 1.4], swirlTurn: 0.6, swirlTight: 1.2,
  deepLight: 0.09, deepReach: 0.22, // starting numbers: light scattered many times still reaches the deep vapour (a share, and how much slower it dies)
  sunGain: 0.62, sunFloor: 0.34, skyGain: 0.66, // starting numbers: the sun's and the sky's share in the vapour's light
  hgForward: 0.8, hgBack: -0.3, // same
  levelSteps: { high: 1, medium: 0.75, low: 0.5 }, // starting numbers
  marchLenM: 0.34, sigmaPerM: 55, tileM: 0.12, // starting numbers; one tile a loop is 15 mm/s (MOTION 2.4: 10 to 20)
};
