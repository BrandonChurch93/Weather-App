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
  thread: [1.0, 0.7], // the thread's share of the way fallen, and the shown seconds over which it thins away. Starting numbers.
  // The teardrop (the lead's ruling D57): the head tapers upward over at least this many of its widths; the thread
  // above it is a hair this many mm wide. Starting numbers.
  head: [1.5, 0.45],
  // The thread's dashes: their period in metres, the share of it that is drawn, and a second longer beat (in periods)
  // with the share of it that keeps its dashes, so the breaks are uneven. Starting numbers.
  dash: [0.012, 0.62, 2.7, 0.7],
  levelCount: { high: 1, medium: 1, low: 0.75 }, // starting numbers
};
