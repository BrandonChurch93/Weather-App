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
  lowR: [0.003, 0.0075], lowH: [0.003, 0.006], tallR: [0.01, 0.0175], tallH: [0.008, 0.015], // same
};

export const WATER = {
  // MOTION 2.2, row 4 to 12 mph: longest wave 0.40 m, 5 to 10 mm trough to crest
  trains: 8, longestM: 0.4, slopeAmp: 0.022, spreadDeg: [20, 35],
  mirrorScale: { desktop: 0.5, ipad: 0.5, iphone: 1 / 3 }, // METHOD 16
  deep: [0.003, 0.006, 0.02],
};
