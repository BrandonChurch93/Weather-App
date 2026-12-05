// Named settings of the bow and the grade.

export const BOW = {
  planeBehindM: 0.15, bandShare: 0.18, // METHOD 8
  noRing: { radiusShare: 0.6, liftM: 0 }, ring: { radiusM: 0.26, liftM: 0.12 }, // MOTION 3.6
  bowAngleDeg: 42, edgeAngleRad: 0.62, // edge: starting number, where the circle leaves the glass
  strength: 0.42, landBoost: 0.25, shimmer: 0.08, // MOTION 3.6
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

// The small lights of the scene itself that light() carries beside the sun: at most this many. STATED by the family's
// builder: one for each sun body of the week at the Showcase (FRI, SAT, SUN, WED).
export const NEAR = { count: 4 } as const;
