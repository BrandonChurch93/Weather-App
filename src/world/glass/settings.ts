// Named settings of the glass and the vapour inside it. A number the kit names by a config key is read from the config, never from here.

export const GLASS = {
  ior: 1.52, // kit/03-METHOD.md, 1. Glass, numbers
  waterIor: 1.333, // same
  // The wall. A look setting, set from the approved picture (lead's ruling, Dec 5, 2026), not from METHOD's 4%.
  // Source: references/approved/screens/desktop, Desktop 01 Now, at full size (2 px to a CSS px). From the outline inward
  // the rim is a bright line, a dark line and then the inner wall's bright line. The first two together are 26, 28 and
  // 26 px wide on the left, top and right lobes, whose radii are about 110, 175 and 120 px (0.24, 0.16 and 0.22 of the
  // radius). The width is the same on a small lobe and a large one, so the wall is one thickness, as blown glass has:
  // 27 px, 13.5 CSS px, 18 mm at the picture's 0.74 CSS px to a mm. wallShare is its upper bound on a small lobe.
  wallM: 0.018,
  wallShare: 0.24,
  // A front lobe's edge where it crosses the body behind it (lead's ruling D51: one cast body). Source: the same picture,
  // four inner edges read at full size: a bright line 2 to 4 px and a dark line 4 to 7 px, 6 to 10 px together, 3 to 5
  // CSS px, about 5 mm. seamBehindM: how much of the body must stand behind a lobe, on the view ray, for its edge to
  // count as a seam and not as the outline (from, to; starting numbers).
  seamM: 0.005, seamBehindM: [0.01, 0.04],
  rimSplit: 0.006 / 0.52, // index spread 0.006 either side of 1.52, as a share of the bend; same
  absorbPerM: [1.2, 0.6, 0.4], // starting number: a faint tint on a longer path in glass; clear glass takes a few percent over its two walls, not more
  reachM: 2.5, // starting number: how far behind the glass the leaving ray is landed on the picture
  // The small bodies' glass (lead's ruling D80; kept by the family's builder, src/world/family). Each is a default that
  // leaves every large body as it was: floorM, the least radius a face is bent by (a dress may name a smaller one, so a
  // ray, a drop or a small ball bends by its true radius); slabReachM, how far behind a slab's far face the picture is
  // read (what lies right under a plate is seen, shifted a little); smallReachM, the same for a small solid's ball.
  floorM: 0.02, slabReachM: 0.0, smallReachM: 2.5,
  singleReachM: 0.6, // starting number, single-surface route
  // The glass's bright lines (lead's ruling D63). Every one is the ONE body of light() (the sun, or the moon): its
  // direction, its colour and its strength of the instant, dimmed by the sky's cover over it; each is exactly zero when
  // that light is zero. Three named terms of one part, starting numbers set against approved Desktop 01:
  // sunLine: the light the wall carries round and lets out at the outline, in closed form (not traced): by the wall's
  //   path along the ray, times a forward lobe about the sun's direction. gain; tight, the lobe's power; turn, how far
  //   the wall turns the ray outward for that lobe (a share of the face's own direction beside the view ray's), so
  //   the side of the body toward the sun is the bright side; sharp, how fast the first line falls inward from the outline.
  // sunLineSecond: the same light where the path just reaches the hollow, the second line one wall inside the first:
  //   its share of the first, and its width as a share of the wall.
  // sunGlint: the sun's own mirror image on the outer face, sharp: gain, and the power that sets its size on the face.
  // sheen: the sky's mirror image, at the true Fresnel share times this (1 is the plain figure).
  sunLine: { gain: 10.0, tight: 4.0, turn: 1.0, sharp: 8.0 },
  sunLineSecond: { gain: 2.4, width: 0.006 },
  sunGlint: { gain: 40.0, tight: 400.0 },
  sheen: 1.0,
  innerMirror: 1.0, // starting number: the share of the inner wall's mirror that is drawn (1 is the plain Fresnel figure)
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
