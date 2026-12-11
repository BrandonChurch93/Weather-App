// Named settings of the dust heap (kit/spec/MOTION.md 3.15; the row `dust-heap` of parts/PARTS.json): numbers no config
// key names. Starting numbers of a first form, read by eye on the approved picture Showcase Dust (its sculpture's box 282 to
// 1101 by 133 to 542 at half size): the heap lies on the top stream's upper face, from about 0.13 to 0.24 of the box's
// width right of its middle, about 0.02 of the width tall, thickest toward the curl. None is measured to a pixel.

export const HEAP = {
  /** The part this folder draws, and the part of the glass it lies on (src/world/glass/streams.ts, the first of `STREAMS.three`). */
  part: 'dust-heap',
  on: 'dust-streams',
  /** The pass it is drawn in: over the glass, as what lies on its face. */
  pass: 'front',
  /** Where it lies along the top stream's run, as shares of the run from the tail (0) to where the curl begins (1). */
  along: [0.8, 0.985],
  /** How far round the tube it reaches from the tube's top to each side, in degrees. */
  roundDeg: 68,
  /** Its greatest height over the glass, as a share of the box's width. */
  tall: 0.017,
  /** Its outline along the run: the height is `u ** rise * (1 - u) ** fall`, made 1 at its greatest; so it thins to a streak upwind. */
  rise: 1.1,
  fall: 0.5,
  /** Its outline across: the cosine of the way round, to this power. */
  across: 1.3,
  /** The lumps of its top: the least share of the height a place keeps, and how many lumps along and across. */
  lumpKeep: 0.3,
  lumps: [13, 4],
  /** How far its foot stands inside the glass's face, as a share of the tube's radius there, so no gap shows under it. */
  sink: 0.06,
  /** The grid it is made of, along and across. */
  cut: [44, 14],
  /** The loose grains on the glass round it: how many, the run they lie on (shares of the run), how far round the tube (degrees), and their sizes as shares of the box's width. */
  grains: { count: 90, along: [0.46, 0.995], roundDeg: 80, size: [0.0016, 0.0042], tall: 0.7 },
  /** Its matter: the dust's own colour (linear, before the light), and how dark its darkest grain is against its palest. */
  albedo: [0.46, 0.27, 0.13],
  dark: 0.45,
  /** How many grains of its pattern lie across the box's width, and the pattern's own period down the face in grains (a multiple of four: the coarse grains are four wide): it creeps one period a cycle. */
  grainsAcross: 300,
  creepCells: 16,
  /** The light on it: the fills' share and the sun's share (the one light's own names, src/world/light/env.ts). */
  fill: 1,
  key: 1,
  /** The slide: a swell that runs down the face once a loop, as a share of the height there, and how many swells lie on the heap. */
  slide: 0.12,
  slides: 1,
  /** Under reduced motion the creep and the slide run at this share of their speed (MOTION 3.15: half), so one cycle takes two loops. */
  reducedK: 0.5,
  /** The glass's hover: its place in the loop, the pipeline's own number (src/world/pipeline.ts, `hover.y`), so the heap rides the glass. */
  hoverPhase: 0.13,
} as const;
