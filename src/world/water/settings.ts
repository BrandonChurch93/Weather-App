// Named settings of the sea, the rings and the crowns.

export const RINGS = {
  speedMS: 0.26, // front speed, real: MOTION 2.2 (0.23 to 0.30)
  // per class (under 1.2 mm, 1.2 to 2 mm, 2 mm and over): crests, reach m, life real s, height m
  crests: [3, 4, 5.5], reachM: [0.05, 0.2, 0.5], lifeS: [1, 2, 3.2], heightM: [0.00012, 0.0003, 0.0008],
  crestGapM: 0.017, squareM: 2.0, // METHOD 3: the 2 m square
  sizePx: { desktop: 1024, ipad: 512, iphone: 512 },
};

export const CROWN = {
  lifeS: 0.11, // real: MOTION 2.2 (20 to 110 ms)
  // The crown's radius at its foot and its height, in metres, low and tall. The low crown is at the approved
  // pictures' size: MOTION 2.1 MEASURED the crowns of the Rain picture 50 to 80 px wide and about 30 px tall at
  // 0.43 mm a px, so 21 to 34 mm wide (the foot flares by half at the lip) and about 13 mm tall. The tall crown keeps
  // MOTION 2.2's numbers.
  lowR: [0.008, 0.012], lowH: [0.02, 0.03], tallR: [0.011, 0.015], tallH: [0.03, 0.04],
  // The crown's own light, through light(): the share of the sun on its sun side (a splash is white where the low
  // sun strikes it), and the share of the sky's fills it scatters. Starting numbers, looked at beside Desktop 01.
  // `sunAll`: the share of that sun a bead on the far side still shows (a bead of spray is a ball of water: it
  // throws a glint of the sun from wherever it stands). The lead's ruling D96: bright bursts, about 60 px wide at
  // 2816 (40 mm at the lip), seen at the app's size; so the low crown is wider and taller than MOTION 2.1's.
  sun: 9.0, sunAll: 0.6, sky: 8.0,
  // How much of what is behind it the sheet covers where it is seen square on.
  sheet: 0.0,
  // The spray (the lead's ruling, Dec 5): the beads of a crown stand in this many cells around it and this many up
  // it, each of this radius in cells, and a cell holds a bead when its seeded number is over the last number.
  beads: [16, 8, 0.16, 0.35],
  // How far the lip is thrown out past the foot, as a share of the radius, at the crown's end.
  flare: 0.6,
  // The spray's height over the crown's life, as the half-turns of a throw: it starts at the first share of a
  // half-turn and goes on by the second, so it stands up from the first frame and is still in the air as it fades.
  rise: [0.15, 0.6],
  // The smallest drop that raises a crown, in mm. Desktop 01 holds about 11 crowns at once; at 2,450 drops born a
  // shown second and a crown's 0.22 shown seconds, that is one drop in fifty: 1.8 mm and over.
  fromMm: 1.8,
};

export const WATER = {
  // MOTION 2.2, row 4 to 12 mph: longest wave 0.40 m. At least five trains, 20 to 35 degrees either side of the wind.
  trains: 12, longestM: 0.4, spreadDeg: [20, 35],
  firstSpread: 0.3, // the longest train keeps nearest the wind: this share of its drawn spread
  mostShare: 0.2, // no train carries more of the slope's energy than this (MOTION 2.2, METHOD 3: no-sine)
  // Each train is this share of the one before in length.
  lengthStep: 0.72,
  // The slope of the longest train. FITTED to approved Desktop 01 Now (tests/water-measure.mjs, the contrast of the
  // bands in the windows left, right, far and low): MOTION 2.2 calls its heights starting numbers. Was 0.022.
  slopeAmp: 0.006,
  // How the slope changes from one train to the next shorter one (as length to this power): below zero the short
  // ripples are the steeper, as on real water, where the short waves carry the slope. FITTED with slopeAmp. At 0.25
  // the longest train held 25% of the slope's energy, over the 20% the named fault "sine-wave ripples" allows; at
  // -0.12 the shortest holds 19% (test no-sine).
  slopeFall: -0.3,
  // Groups: each train's slope swells and fades along its own crest line and its own run, by a slower wave of this
  // many of its lengths, to this depth (MOTION 2.2: "Heights swell and fade in groups").
  groupLengths: 3.5, groupDepth: 0.7,
  // A train fades from the drawn slope as a pixel's footprint on the water nears its length: its weight is
  // exp(-footFade * (k * footprint)^2), and what fades goes to the far read's mean tilt. FITTED to approved Desktop 01
  // Now (tests/water-measure.mjs, window far: the picture's bands are 6 px tall with soft edges; at 0.08 a train two
  // to four px long was still drawn, as hard lines 2 px tall). At 4 a train under about fourteen px is gone.
  footFade: 4,
  mirrorScale: { desktop: 0.5, ipad: 0.5, iphone: 1 / 3 }, // METHOD 16
  // The mirrored picture is read at a place moved by the slope. A slope turns the mirrored ray by twice itself, but
  // the picture moves by that angle only for a thing far behind the water point: for a thing that stands L behind a
  // point t from the eye it moves by L / (t + L) of it. The things in the mirror stand at two depths, the plates'
  // row and the sculpture (values handed in by the pipeline from config/showcase.json, the camera); past the
  // sculpture only far things are mirrored. `standBlend` is the share of the plates' depth over which the first case passes to
  // the second, before the plates and behind them: slow behind, or the water behind a plate reads the plate's image. Without this a plate's image, which lies millimetres from its plate, was thrown as far as the sky's.
  standBlend: [0.04, 0.6],
  // The body colour of the water where it is not mirror. FITTED to approved Desktop 01 Now, the bottom rows of the
  // windows left and right (picture 7, 14, 28 of 255; with 0.003, 0.006, 0.02 ours stood at 1, 7, 28).
  deep: [0.012, 0.017, 0.02],
};
