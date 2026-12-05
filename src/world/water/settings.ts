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
  lowR: [0.007, 0.0115], lowH: [0.009, 0.014], tallR: [0.01, 0.0175], tallH: [0.008, 0.015],
  // The crown's own light, through light(): the share of the sun on its sun side (a splash is white where the low
  // sun strikes it), and the share of the sky's fills it scatters. Starting numbers, looked at beside Desktop 01.
  sun: 0.15, sky: 0.3,
  // How much of what is behind it the sheet covers where it is seen square on.
  sheet: 0.12,
};

export const WATER = {
  // MOTION 2.2, row 4 to 12 mph: longest wave 0.40 m, 5 to 10 mm trough to crest
  trains: 8, longestM: 0.4, slopeAmp: 0.022, spreadDeg: [20, 35],
  mirrorScale: { desktop: 0.5, ipad: 0.5, iphone: 1 / 3 }, // METHOD 16
  deep: [0.003, 0.006, 0.02],
};
