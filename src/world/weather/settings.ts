// Named settings of the rain.

export const RAIN = {
  // kit/spec/MOTION.md 2.2, row 1.5 mm/h (the rate of `rainbow`, config kinds.rainbow.rateMmH)
  bornPerShownSecond: 98, crownShare: 0.12, tallShare: 0.008,
  areaM: [0.42, 0.2], // the oval under the cloud; same
  hangShownS: 0.6, // starting number: a bead swells before it lets go
  leanDegTimesMm: 18, // MOTION 3.6: 15 deg at 1.2 mm and 6 deg at 3 mm
  iphoneCount: 0.5, // MOTION 2.1, iPhone
  levelCount: { high: 1, medium: 1, low: 0.75 }, // starting numbers
};
