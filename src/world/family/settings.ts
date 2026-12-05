// Named settings of the small family: the row of plates and the icons over them (kit/03-METHOD.md part 11,
// kit/spec/MOTION.md 2.5, 4 and 7.2). Sizes the kit names by a config key come through the stage, never from here.

/** STAND-IN, flagged: the showcase moment's seven codes, TODAY to WED (kit/sheets/rainbow.md 4.8). Used only where an icon object carries `code: null`; the stage will pass `day[d].icon`. */
export const STAND_IN_SHOWCASE_CODES: readonly string[] = ['I12', 'I01', 'I03', 'I01', 'I17', 'I12', 'I03'];
/** STAND-IN, flagged: the frame carries no reduced-motion word yet, so the family draws its full motion. */
export const STAND_IN_REDUCED_MOTION = false;
/** STAND-IN, flagged: the glass dress takes no moving positions, so each drop of a rain icon is one draw (over the table's 2 draws an object). */
export const STAND_IN_DROP_DRAWS = true;

/** The icon codes this piece builds (kit/spec/SCREENS.md): the sun, the sun behind a cloud, a cloud with drops, a thunder cloud with a bolt. */
/** The glass's grade for each (METHOD part 1: medium and small objects use `light glass`). */
export const GRADES = { plate: 'light', cloud: 'light', solid: 'light' } as const;

export const BUILT_CODES = ['I01', 'I03', 'I12', 'I17'] as const;
export type BuiltCode = (typeof BUILT_CODES)[number];

/** The table of METHOD part 11. */
export const BUDGET = {
  medium: { triangles: 6000, draws: 2, onScreen: 14 },
  small: { triangles: 1200, draws: 1, onScreen: { desktop: 16, ipad: 16, iphone: 12 } },
  /** An object drawn this wide or less is small (law M9). CSS px. */
  smallPx: 48,
  /** No feature finer than this at the drawn size (law M9). CSS px. */
  finestPx: 1.5,
} as const;

// The plate. MEASURED by eye on references/approved/icons/platform (I01, I03, I12, I17 at 2816 px wide): the plate is
// 1277 px wide, its top face an ellipse 235 px high, and 103 px of its side stand over the water: 0.08 of the width.
// The stage gives a thickness of 0.12 of the width, so a third of it rides under the surface. The rim is round, with a
// low lip round a shallow dish (the bright line inside the rim on every picture).
export const PLATE = {
  /** The share of the thickness under the resting water. The stage stands the plate's foot on the water; the drawer lowers it by this. */
  draughtShare: 0.33,
  /** The rim's rounding radius as a share of the thickness (0.5 is a full round edge). */
  rimRoundShare: 0.4,
  /** The dish: how far the top face lies under the lip, as a share of the thickness, and how wide the lip's inner slope is. */
  dishShare: 0.14, lipShare: 0.9,
  /** Steps round the plate and along each rounding. */
  steps: 64, arcSteps: 6, lipSteps: 4,
  /** MOTION 2.5: rise and sink as a share of the width, tip in degrees, 1 cycle a loop, each plate this share of a loop behind its upwind neighbour. */
  riseShare: 0.015, tipDeg: 0.8, cycles: 1, lagShare: 1 / 7,
  /** The tip leads the rise by a quarter cycle: a float tips to the slope of the swell, which is steepest as it rises. */
  tipLead: 0.25,
  /** MOTION 2.5, reduced motion: rise and tip at half size. */
  reducedShare: 0.5,
} as const;

// The icon over a plate. MEASURED by eye on the same pictures and on Desktop 01 Now: the sun with its rays is 0.50 of
// its plate's width and the cloud 0.64; the centre stands 0.53 of the width over the water. On Desktop 01 Now, the row
// as the app shows it, the cloud is 0.67 of its plate and the sun 0.62: the row's picture is the one followed.
export const ICON = {
  /** The icon's width as a share of its plate's width (agreed with the stager of Now: sized from the plate, not from the icon's box). */
  spanShare: 0.68,
  /** MOTION 2.4: `hover` as a share of the icon's height, 1 cycle a loop; 7.2: each plate's starts this share of a loop after the one on its left. */
  hoverShare: 0.03, hoverCycles: 1, hoverLagShare: 1 / 7,
  /** A shell's wall as a share of the lobe's radius. METHOD part 1 says 4%; the pictures of the icons show a wall near a tenth of the lobe, and the large cloud's is set from its picture the same way. */
  wallShare: 0.1,
} as const;

export const SUN = {
  /** The kit's sun has 12 rays (MOTION 3.1). */
  rays: 12,
  /** Shares of the sun's whole width (ball and rays): the ball's radius, where a ray starts and ends, and its radius at the foot. MEASURED on I01: ball 0.52 of the whole. */
  ballShare: 0.26, rayFromShare: 0.275, rayToShare: 0.5, rayFootShare: { medium: 0.05, small: 0.055 },
  /** The rays turn one ray spacing a loop (MOTION 3.1 and 4.5: Rays turn), so the loop closes on itself. */
  turnsPerLoop: 1,
  /** The amber of the sun's ball (LOOK; the world's builder measured [2, 14, 40] a metre on a 50 mm ball): what the glass takes of red, green and blue across one diameter. */
  amberAcross: [0.04, 0.3, 0.9],
  /** The sun's width as a share of the icon's span, alone (I01) and behind a cloud (I03). */
  aloneShare: 0.92, behindShare: 0.6,
  steps: { medium: 24, small: 12 }, rings: { medium: 12, small: 6 }, raySteps: { medium: 8, small: 4 },
} as const;

// The small cloud: balls joined, as the large cloud is (src/world/glass/shape.ts builds it). Centre x, y, z and radius
// in shares of the cloud's width, read by eye off I12: a tall middle lobe, a lower lobe each side, a flat foot.
export const CLOUD = {
  lobes: [
    [-0.3, -0.05, 0, 0.17],
    [-0.09, 0.08, 0, 0.24],
    [0.17, 0.02, 0, 0.21],
    [0.33, -0.07, 0, 0.14],
    [0.0, -0.1, 0.02, 0.17],
    [-0.17, -0.1, 0.02, 0.16],
    [0.17, -0.11, 0.02, 0.15],
  ],
  /** The lobe builder works in the large cloud's metres (its seam width and steps are absolute), so the icon's cloud is built this wide and scaled down. */
  builtWidthM: 0.6,
  detail: { medium: 12, small: 4 },
  /** Vertices nearer than this, in built metres, are one vertex (the builder gives every triangle its own three). */
  weldM: 2e-5,
  /** The cloud's width as a share of the icon's span, alone and in front of a sun. */
  aloneShare: 1, beforeSunShare: 0.8,
  /** MOTION 4.5, I03: the cloud slides this far each way across the sun, as a share of the span (0.02 m on the 0.6 m sculpture). */
  slideShare: 0.02 / 0.6, slideCycles: 1,
} as const;

export const DROPS = {
  /** MOTION 4.5, I12: three lanes, the centre lane lets go first. Each lane: x as a share of the span, and its start in the cycle. */
  lanes: [{ x: 0, start: 0 }, { x: -0.2, start: 1 / 3 }, { x: 0.2, start: 2 / 3 }],
  /** A drop's height as a share of the span, and its widest radius as a share of its height. */
  heightShare: 0.22, radiusShare: 0.24,
  /** Cycles a loop, and the shares of a cycle a drop swells under the cloud and falls; the rest it lies on the plate and sinks into the bead of water there. */
  cycles: 2, swellShare: 0.45, fallShare: 0.4,
  steps: { medium: 12, small: 8 }, rings: { medium: 8, small: 5 },
} as const;

export const BOLT = {
  /** The outline, counter-clockwise, in shares of the bolt's height about its middle (read by eye off I17). */
  outline: [[-0.1, 0.5], [-0.3, -0.06], [-0.04, -0.06], [-0.24, -0.5], [0.3, 0.1], [0.06, 0.1], [0.28, 0.5]],
  /** Its depth and its height as shares of its height and of the span. */
  depthShare: 0.16, heightShare: 0.5,
  /** How far the cap's edge leans outward: the share of the outline's direction in a cap vertex's normal. */
  bevel: 0.6,
  /** The narrowest arm of the outline, as a share of its height (the step at the middle). */
  narrowShare: 0.2,
  /** The pulse of light runs down the bolt this many times a loop (METHOD part 11). */
  pulsesPerLoop: 2,
} as const;

/** Where the pieces of each icon stand: x, y in shares of the span from the icon's centre, z toward the camera. */
export const PLACES = {
  I01: { sun: [0, 0, 0] },
  I03: { sun: [0.17, 0.14, -0.12], cloud: [-0.09, -0.1, 0.1] },
  I12: { cloud: [0, 0.16, 0] },
  I17: { cloud: [0, 0.16, 0], bolt: [0.02, -0.3, 0] },
} as const;
