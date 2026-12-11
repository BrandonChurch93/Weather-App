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

// Named settings of the dust's run along the glass (MOTION 3.15, Leading; the row `dust-run` of parts/PARTS.json). Starting
// numbers of a first form, read by eye on the approved picture Showcase Dust: pale veils of dust lie along and round the
// three streams, wider than the glass, and trail off the curls to the right. None is measured to a pixel.
export const RUN = {
  /** The part this folder draws, and the glass it runs along (the three of `STREAMS.three`). */
  part: 'dust-run',
  on: 'dust-streams',
  /** The pass it is drawn in: behind the glass, so the glass shows it through itself. */
  pass: 'behind',
  /** The share of the wind at the sculpture the dust on the glass runs at (MOTION 3.15, the planner's ruling of Dec 4, 2026: a starting number), and miles an hour in metres a second. */
  windShare: 0.06,
  mphToMs: 0.44704,
  /** The pattern's length along the glass as a share of the box's width, and the most whole patterns that pass in a loop (a stronger wind is drawn no faster: past it the streaks would flicker). */
  pattern: 0.5,
  mostPatterns: 12,
  /** The pattern's cells along one pattern length and across the veil; the second, finer pattern is this many times as fine along. */
  cells: [2, 7],
  fine: 3,
  /** The veil's half width: so many radii of the tube, and never less than this share of the box's width. */
  wideTubes: 3.2,
  wideLeast: 0.065,
  /** Round a curl the half width is never more than this share of the curl's own radius, so the veil does not fold over itself. */
  curlMost: 0.8,
  /** How far behind the stream's own middle the veil lies, as a share of the box's width (the tube's radius is 0.025 at most). */
  behind: 0.04,
  /** The share of the run over which the dust gathers from nothing at the tail. */
  tailIn: 0.3,
  /** Where on the curl (a share of it) the dust leaves for the plume, and how much of it stays on the glass to the curl's tip. */
  leave: 0.42,
  pastLeave: 0.25,
  /** The plume: its length as a share of the box's width in a wind of `atMph`, the least and most it grows with the wind, its half width at its end (a share of the box's width), how it leans off the wind's way (degrees, the way its curl winds), how far it sags (a share of its length), the share of it over which it gathers, and the power it thins by. */
  plume: { long: 0.3, atMph: 30, least: 0.5, most: 1.5, wide: 0.075, leanDeg: 8, sag: 0.12, rise: 0.12, thin: 1.4 },
  /** The grid: steps of the run, of the curl and of the plume. */
  cut: [24, 28, 12],
  /** Its matter: the pale dust's colour (linear, before the light), how much of what is behind it the thickest place hides, and the least share of that a thin place keeps. */
  albedo: [0.9, 0.66, 0.4],
  /** How many times the fills' light on a facing the dust in the air returns: it is lit through from every side, so it stands paler than the sky behind it (the fills alone return about a tenth of the dust sky's own light, SEEN Dec 11, 2026). By eye. */
  gain: 30,
  /** How dark its darkest streak is against its palest. */
  dark: 0.5,
  dense: 0.95,
  thin: 0.12,
  /** The light on it: the fills' share and the sun's share. */
  fill: 1,
  key: 0.7,
} as const;

// Named settings of the grains that hop along the glass (MOTION 3.15, Supporting; the row `dust-grains` of parts/PARTS.json).
// Starting numbers of a first form, read by eye on the approved picture Showcase Dust: dark specks of grit stand over the upper
// faces of the three streams and fly off their ends. None is measured to a pixel.
export const GRAINS = {
  /** The part this folder draws, and the glass it hops along (the three of `STREAMS.three`). */
  part: 'dust-grains',
  on: 'dust-streams',
  /** The pass it is drawn in: over the glass, as the heap is. */
  pass: 'front',
  /** The slots (MOTION 3.15, Loop: grains are slots) on each stream. */
  each: 40,
  /** The most whole ways a grain goes in a loop (a stronger wind is drawn no faster). */
  mostLaps: 8,
  /** The share of a grain's way that is on the glass; the rest is its flight off the run's end. */
  onGlass: 0.78,
  /** The share of the run over which a grain comes from nothing at the tail, and the share of its flight over which it is seen whole before it thins. */
  tailIn: 0.18,
  flyWhole: 0.25,
  /** The hops a grain makes along a run (whole numbers, from and to), and a hop's greatest height as a share of the box's width; a hop keeps at least `hopLeast` of it. */
  hops: [3, 7],
  tall: 0.02,
  hopLeast: 0.35,
  /** The flight off the end: its length downwind and its fall, as shares of the box's width. */
  fly: 0.16,
  fall: 0.05,
  /** A grain's size from and to, as shares of the box's width (its whole width). */
  size: [0.0026, 0.0058],
  /** How far to the eye's side or away a grain rides, as a share of the tube's radius. */
  deep: 0.5,
  /** Its matter: the dust's own colour (the heap's), how dark its darkest grain is against its palest, and the light on it (the fills' share, the sun's share). */
  albedo: [0.46, 0.27, 0.13],
  dark: 0.5,
  fill: 1,
  key: 1,
} as const;

// Named settings of Dust's two events (MOTION 3.15, Events; the lines of src/motion/eventLines.ts fire them). The speeds and
// the beats are the kit's own words; the rest are starting numbers of a first form.
export const DUST_EVENTS = {
  /** `gust` ("x 1.5 for 3 beats, the plume lengthens"): the stream's speed against its own, the beats it lasts, the share of it the speed rises over and falls over, and how much longer the plume stands at its fullest (a share of its length). */
  gust: { name: 'gust', speed: 1.5, beats: 3, ease: 0.25, plume: 0.5 },
  /** `lull` ("x 0.5 for 4 beats, the glass shows clear"): the same, and the share of the dust on the glass that is gone at its clearest. */
  lull: { name: 'lull', speed: 0.5, beats: 4, ease: 0.25, clear: 0.75 },
} as const;
