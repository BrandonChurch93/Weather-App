// Named settings of the bow and the grade.

export const BOW = {
  planeBehindM: 0.15, bandShare: 0.18, // METHOD 8
  // `asideShare` (Dec 12, 2026): without the ring the circle's centre stands this share of the sculpture's width aside of its
  // middle, toward the bow's own side. MEASURED on approved Desktop 01 by a circle through the red band's middle on rows
  // 790 to 990: centre 1386, 1210 px, radius 498; ours on main 23ec4c16 centre 1323, 1203, radius 492: the same circle 63 px
  // to the left, which is 0.077 of the width (492 px are its 0.6). So the bow lands beside Monday's icon, not on it.
  noRing: { radiusShare: 0.6, liftM: 0, asideShare: 0.077 }, ring: { radiusM: 0.26, liftM: 0.12 }, // MOTION 3.6
  bowAngleDeg: 42, edgeAngleRad: 0.62, // edge: starting number, from where the limb's shares are counted for its faded end; the launch's own place is found (`edge`)
  strength: 0.6, landBoost: 0.25, shimmer: 0.08, // MOTION 3.6; strength 0.42 until Dec 12, 2026 (see bands)
  // The bands' own shares of that light (Dec 12, 2026, 12:30 AM MT; MEASURED on approved Desktop 01 at row 900 beside
  // main f51c0441, over the sky beside the bow: the picture's red stands 114 levels over its sky and ours 54, its
  // yellow 90 and ours 73, its green 50 and ours 67): the cool side (violet to green) takes `cool` of the strength and
  // the warm side (orange, red) `warm`, crossing between the shares `from` and `to` of the band's width from inside.
  bands: { cool: 0.7, warm: 2.0, from: 0.5, to: 0.8, redAt: 0.8 },
  // `bow.shoot` (MOTION 3.6, Events), in shares of the event's own length: it lands at `landShare` (the launch on one
  // beat, the landing on the next, at rest on the third: the half of 2 beats); the head is gone `headGoneShare` of the
  // rest after the landing.
  shoot: { landShare: 0.5, headGoneShare: 0.25, clipBeats: 2 }, // clipBeats: the event's written length, for the test clip
  // The head of `bow.shoot` (MOTION 3.6: "a point of white-gold light kindles where the bow's circle passes behind the
  // edge of the glass", "the head is white-gold and about 1.5 times the band's width", "a light in the rain"): a round
  // light on the band's middle line at the lit end, `widthBands` of the band across when grown. On the launch beat
  // it is `pointShare` of that size (the point), and it is grown by the time `grownByLit` of the arc is lit. It is a
  // light, not a disc: two bells over its reach, exp(-fall * distance squared) with the distance in shares of the
  // reach: a wide gold one of light `glow` and exponent `fall`, and a narrow white one at its heart of light `core`
  // and exponent `coreFall` (the scene's linear units). At the reach under a fiftieth of the peak is left; over the
  // last `rimShare` of (1 - distance squared) that is taken to nothing, so nothing is drawn past the reach and
  // nothing seen is cut. Along the circle it is `alongShare` of its width across, so it leads the band and does not
  // sit on it. The lead's ruling of Dec 5, 2026, 7:33 PM MT: on the whole drawing, glow on, the head across the
  // circle at a tenth of its own peak over the ground is `widthBands` band widths within 0.15, at half its peak 0.7
  // to 1.0, with no rim and no plateau; its reach may run to `reachBands` band widths (lab/glass/bow-head.py).
  // The lights and the exponents are starting numbers, pulled to that measure on Desktop.
  head: { widthBands: 1.5, reachBands: 2.2, pointShare: 0.03, grownByLit: 0.15, fall: 5.4, coreFall: 12, rimShare: 0.08, core: 1.63, glow: 0.57, alongShare: 0.6 },
  // Where the launch stands (MOTION 3.6, section 11: the first lit pixel is where the bow's circle passes behind the
  // edge of the glass): found each frame of the run by walking the circle's middle line back from the bow's end in
  // `steps` and asking whether the glass stands before it, then halving `halvings` times. A ray to the circle is
  // followed through the glass's own shape in at most `traceSteps`, and stands in the glass within `hitM` of it.
  // Where no glass covers the circle the launch stands at `edgeAngleRad`. Starting numbers.
  edge: { steps: 48, halvings: 10, traceSteps: 96, hitM: 0.00005 },
  // The bow's mark for the sea (fault 69, agreed with the water's builder, Dec 5, 11:56 PM MT): after the mirror's
  // last draw the bow's quad is drawn into it once more, depth only, so the mirror's depth says where the bow
  // stands and the water can give its foot a tight image. A fragment whose light (the largest of its three
  // colours) is under `floor` writes no mark, so the band's soft edge leaves no hard-edged depth. Starting number:
  // about a twentieth of the band's strength.
  mark: { floor: 0.02 },
};

export const GRADE = { contrast: 1.06, saturation: 1.08 }; // starting numbers, until the look lock

// The place of Showcase mode (kit/spec/DATA.md 1 and 10.10: Denver, Colorado), used where the caller hands no place.
export const SHOWCASE_PLACE = { latDeg: 39.7392, lonDeg: -104.9903, heightM: 1609 };

// Under this the sun no longer moves the bow's circle (the end of twilight).
export const SUN_LOWEST_DEG = -18;

// The panorama's blurred copy (METHOD part 1: reflections blurred by roughness). The cone's half-opening at
// roughness 1 as a tangent (about 35 degrees), the centre tap's weight, and the roughness by which the copy is fully blurred.
// Starting numbers.
export const ROUGH = { coneTan: 0.7, centreWeight: 2, fullBy: 4 };

// The small lights of the scene itself that light() carries beside the sun: at most this many. First six: the hour ring's
// two named lights (the NOW mark and the runner) and one for each sun body of the week at the Showcase (FRI, SAT,
// SUN, WED). MEASURED by the world's builder (Q45): with four places and the stated order of entry (./near.ts) the
// week suns of SUN and WED lost their light on iPad and iPhone; with six every named light enters.
// Ten since Dec 6, 2026 (the lead's ruling of 9:06 AM MT). MEASURED by the sky's builder on the Showcase's sunny
// frame, seconds a frame in the cloud's software renderer, median of 5, six then ten then six again: Desktop 3.935,
// 3.900, 3.904 (the frame the same to the bit); iPad 3.814, 3.841, 3.982 and iPhone 3.109, 3.115, 3.280 (the frame
// moves on both; which lights enter there was not looked at). No cost over the run's own spread.
export const NEAR = { count: 10 } as const;

// The sky read over a span of height (skySpan in env.ts, for the sea's far read): how many reads of the panorama's
// blurred copy stand up and down the span. A starting number: five reads under a bell leave no step where the span
// is 12 texels of that copy or less (a span of 0.09 in the sine of the height is 11.5 of its 128 rows).
export const SPAN = { taps: 5 } as const;

