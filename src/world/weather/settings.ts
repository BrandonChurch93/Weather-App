// Named settings of the rain.

// kit/spec/MOTION.md 2.2, row 1.5 mm/h (the rate of `rainbow`, config kinds.rainbow.rateMmH): born per second on
// screen at S 0.5, with the planner's density gain of 3 (a starting number) already in it.
const BORN_AT_GAIN_3 = 98;
// The density gain, tuned (MOTION 2.2, Count: "a density gain of 3, a starting number"). It is held here as the gain
// over the table's 3. Tuned against approved Desktop 01 with tests/rain-measure.mjs: at 1 the still held 64 marks in
// the three windows where the picture holds 289.
const GAIN_OVER_TABLE = 10;

export const RAIN = {
  bornPerShownSecond: BORN_AT_GAIN_3 * GAIN_OVER_TABLE, crownShare: 0.12, tallShare: 0.008,
  areaM: [0.42, 0.2], // the oval under the cloud; same
  // Where the oval's middle stands against the sculpture's middle, in metres. Desktop 01's rain runs from x 1092 to
  // 1742 of 2816 under a cloud whose middle is at 1337: the oval's own width, standing 0.06 m to the right.
  areaMidM: [0.012, 0],
  hangShownS: 0.6, // starting number: a bead swells before it lets go
  // The lean seen, in degrees times the drop's mm, and the most a drop may lean. MOTION 3.6 gives 15 deg at 1.2 mm
  // to screen right (18 here). The approved pictures lean the other way and less: Desktop 01 reads a median of
  // -8 deg (tests/rain-measure.mjs, all three windows), and the picture is the look. The median drop is 0.73 mm.
  leanDegTimesMm: -6.6, leanMostDeg: 30,
  iphoneCount: 0.5, // MOTION 2.1, iPhone
  edgeShare: 0.8, // the seen width as a share of the drawn card (its soft edge is half gone there)
  // The sun's rim on a drop, MOTION 3.6 (every drop rim-lit warm from the sun's side): gain, the mean of the rim
  // across a drop narrower than a pixel, and the share of a pixel under which the mean is used. Starting numbers.
  sunRim: [4.0, 0.4, 0.6],
  // The whole mark's light against the ground behind it (the picture's marks stand 1.13 to 1.17 times their ground
  // at the median), and the share of the sky's light a drop keeps of what it mirrors. Tuned by the measure.
  gain: 0.45, skyShare: 1.0,
  // The cloud's shadow on its own rain, from the one sun of light(): the cloud's footprint as a multiple of the
  // rain's oval, the soft edge of the shadow in metres, and the share of the sun's rim a shaded drop keeps.
  shade: [1.0, 0.012, 0.5],
  // Rain is drawn only where nothing nearer than this share of the far plane stands: never over the front of glass.
  behindAll: 1e-5,
  thread: [1.0, 0.7],
  // No two threads alike: a thread's length is the way fallen times a share between these two, by the slot's own
  // seeded number raised to this power (most threads short, a few long). Starting numbers.
  threadShare: [0.15, 1.0, 1.2], // the thread's share of the way fallen, and the shown seconds over which it thins away. Starting numbers.
  // The teardrop (the lead's ruling D57): the head tapers upward over at least this many of its widths; the thread
  // above it is a hair this many mm wide. Starting numbers.
  head: [1.5, 0.22],
  // The thread's dashes: their period in metres, the share of it that is drawn, and a second longer beat (in periods)
  // with the share of it that keeps its dashes, so the breaks are uneven. Starting numbers.
  dash: [0.008, 0.45, 3.3, 0.65],
  // A thread is whole behind its head and breaks into dashes only from this share of its length on, toward its old end.
  breakFrom: 0.0,
  // How fast a thread's light falls away from its head toward its old end: the power of the share left.
  threadFade: 1.0,
  levelCount: { high: 1, medium: 1, low: 0.75 }, // starting numbers
};
