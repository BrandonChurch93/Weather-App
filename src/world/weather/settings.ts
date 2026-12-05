// Named settings of the rain.

export const RAIN = {
  // kit/spec/MOTION.md 2.2, row 1.5 mm/h (the rate of `rainbow`, config kinds.rainbow.rateMmH)
  bornPerShownSecond: 98, crownShare: 0.12, tallShare: 0.008,
  areaM: [0.42, 0.2], // the oval under the cloud; same
  hangShownS: 0.6, // starting number: a bead swells before it lets go
  leanDegTimesMm: 18, // MOTION 3.6: 15 deg at 1.2 mm and 6 deg at 3 mm
  iphoneCount: 0.5, // MOTION 2.1, iPhone
  edgeShare: 0.8, // the seen width as a share of the drawn card (its soft edge is half gone there)
  // The sun's rim on a drop, MOTION 3.6 (every drop rim-lit warm from the sun's side): gain, the mean of the rim
  // across a drop narrower than a pixel, and the share of a pixel under which the mean is used. Starting numbers.
  sunRim: [4.0, 0.4, 0.6],
  thread: [0.9, 0.4], // the thread's share of the way fallen, and the shown seconds over which it thins away. Starting numbers.
  levelCount: { high: 1, medium: 1, low: 0.75 }, // starting numbers
};
