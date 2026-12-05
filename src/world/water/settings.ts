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
  // The crown is a small burst from the hit (the lead's rulings D107 and D117): a few tall uneven blobs of broken
  // water that stand at the hit, and a fine spray of beads about and over them. No flat disc. Desktop 01's bursts
  // read 23 px wide and 33 px tall at 2816 wide (tests/rain-measure.mjs --crowns), about 16 by 22 mm.
  // `lowR`, `tallR`: the half width in metres of the hit's broken water, for a low and a tall crown: a blob is a
  // share of it wide. `lowH`, `tallH`: the height in metres the highest beads rise to (MOTION 2.2's numbers for the
  // tall crown).
  lowR: [0.0015, 0.0025], lowH: [0.02, 0.03], tallR: [0.002, 0.003], tallH: [0.03, 0.04],
  // The crown's own light, through light(): the share of the sun a bead's glint shows (a splash is white where the
  // low sun strikes it), the share of that the dimmest bead still shows (a bead of spray is a ball of water: it
  // throws a glint of the sun from wherever it stands), and the share of the sky's fills the broken water scatters.
  sun: 2.2, sunAll: 0.5, sky: 2.6,
  // The burst. `parts`: how many parts a crown throws, blobs and beads together (ten: the picture's bursts hold
  // nine bright blobs each); `blobs`: how many of them are the tall blobs at the hit. Every part's own numbers come
  // from the drop's seed.
  // A bead of spray: `outMS`: its speed away from the hit, m/s, least and most; `upShare`: its speed up, as a share
  // of the speed that reaches the crown's height, least and most (such a bead falls back into the sea inside the
  // crown's life and is gone); `highShare`: the share of beads thrown high; `highUp`: a high bead's least share of
  // that speed (the most is `highMost`); `highOut`: a high bead's speed away, as a share of the others' (it goes up
  // more than out); `sizeM`: a bead's radius in metres, least and most; `tilt`: how far a bead thrown toward or
  // away from the eye stands up or down the picture, as a share of its way (the eye looks a little down on the
  // sea); `dim`, `most`: the cover of the faintest bead and of the brightest (the picture's spray is faint dots about
  // the bright blobs: most of it stands under 0.3 of white over the sea, the blobs over).
  // A blob: `blobWide`: its half width as a share of the hit's half width, least and most; `blobTall`: its height
  // over its width, least and most; `blobOutMS`: the most speed it leaves the hit with, m/s (it stays near);
  // `blobUp`: its speed up, as a share as above, least and most; `blobApart`: how far from the hit it
  // stands at the start, as a share of the hit's half width, at most; `uneven`: how far its edge stands in and out of an
  // oval, as a share of its size (three lobes about it, turned by the seed); `blobFade`: the share of its cover it
  // has lost at the crown's end.
  // The fine spray (`fine`): the picture's bursts stand in a plume of many faint dots. They are drawn as a field
  // of beads in the space of their speeds, so every one flies its own way under g at the cost of one step a pixel:
  // `cellMS`: the field holds one place for a bead in every square this many m/s wide; `share`: the share of the
  // places that hold a bead, at the middle of the plume; `outMS`: the speed away from the hit where the plume ends
  // (it ends upward at the speed that reaches the crown's height); `sizeM`: a bead's radius, least and most;
  // `cover`: its cover, least and most (faint: under the blobs'); `stray`: how far a bead's own speed stands from
  // the middle of its place, as a share of the place.
  burst: {
    parts: 10, blobs: 3, outMS: [0.04, 0.22], upShare: [0.5, 0.85], highShare: 0.3, highUp: 0.8, highMost: 1.0, highOut: 0.5,
    sizeM: [0.0006, 0.0012], tilt: 0.5, dim: 0.3, most: 0.7,
    fine: { cellMS: 0.07, share: 0.6, outMS: 0.2, sizeM: [0.0005, 0.0009], cover: [0.01, 0.045], stray: 0.5 },
    blobWide: [0.35, 0.7], blobTall: [1.8, 3.0], blobOutMS: 0.07, blobUp: [0.15, 0.45], blobApart: 1.0, uneven: 0.35, blobFade: 0.5,
  },
  // The smallest drop that raises a crown, in mm. Desktop 01 holds about six bursts in the 600 px of sea under the
  // cloud; at 2,548 drops born a shown second and a crown's 0.22 shown seconds, one drop in twenty-eight raises one:
  // 1.6 mm and over.
  fromMm: 1.6,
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
