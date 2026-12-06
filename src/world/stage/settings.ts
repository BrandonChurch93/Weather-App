// Named settings of the stage's built bodies (src/world/stage/; the lead's grant of Dec 6, 2026, 3:08 PM MT). Every body
// here is dressed by the glass's own dress (src/world/glass/dress.ts), by import. Starting numbers, read by eye on the
// approved pictures; each says on which.

/**
 * THE ROD, the Storm page's glass measuring rod (kit/spec/MOTION.md 8.3 and 12.8; approved 13 Storm). Its width and
 * height are the staged box's (src/scenes/storm/). Read on Desktop 13 at full size: a clear round rod about 27 px wide
 * with a flat top whose edge is rounded, and at each mark a thin collar standing a little out of it.
 */
export const ROD = {
  /** Faces round the rod. */
  sides: 40,
  /** The rounding of the top's edge and of the foot's, as shares of the rod's radius. */
  topRoundShare: 0.35,
  footRoundShare: 0.12,
  /** Points along a rounding and along a collar's bulge. */
  roundSteps: 5,
  collarSteps: 6,
  /** A mark's collar: how far it stands out of the rod and how tall it is, as shares of the rod's radius. */
  collarOutShare: 0.2,
  collarTallShare: 0.32,
  /** The values the stage hands on the object: the marks' heights as shares of the rod's height, from its foot. */
  marksValue: 'marks',
} as const;
