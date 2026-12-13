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
  /** How many times that light its thick dust returns (the run's thick brown has `RUN.brownGain` the same way: the fills alone return about a tenth of the dust sky's own light). SEEN Dec 12, 2026, 12:00 AM MT: at one time the light the heap stood as a near black wedge with a cut edge, where the picture's is a brown clump of grains that thins into a scatter. Darker again, Dec 12, 2026 (SEEN 4:40 AM MT beside the picture: at 3.2 it was the film's own pale tan and was not told from it; the picture's is dark brown against pale glass): 3.2 to 1.9. */
  gain: 1.9,
  /** Its edge is grains: under this share of its greatest height a place holds fewer and fewer of its grains, down to none, so it has no outline. */
  edge: 0.45,
  /** How the grains are held: a place with no dust holds a grain only where the pattern is over `none`, a full place holds every grain; `soft` is the width of a grain's own edge in the pattern's measure; under the grains lies a haze of `haze` times the dust there; a place is thick brown from `brownFrom` of the dust up to all of it, and pale under that. */
  held: { none: 0.93, soft: 0.07, haze: 0.5, brownFrom: 0.5 },
  /** The film (SEEN the same hour: the picture's glass holds dust on its faces, a pale film with fine grains over the tails and into the curls, thickest by the heap; ours had none): a sheet on the eye's side of each stream, from `from` of its run to `to` of its curl, round the tube from and to `roundDeg` (0 is the tube's top in the box's plane, 90 the eye's side), `lift` of the tube's radius off the face, `across` steps round. Its dust: `most` at its fullest on the top stream and `streams` of that on each, fullest at `peak` of its length and gone at both ends by the powers `ends`, in patches (`patches` along and round, a patch keeping at least `patchKeep`). Its matter is the run's thin tan, lit `gain` times, and its grains glint where the pattern, read a little aside, is under `glint`, returning `glintBy` times that. A first form, by eye. Clearer, Dec 12, 2026 (SEEN 3:45 AM MT beside the picture: ours read as mottled frosted glass, the picture's glass is clear with a little dust on it): `most` 1 to 0.5. */
  film: { from: 0.3, to: 0.6, roundDeg: [-15, 195], lift: 0.06, across: 8, most: 0.5, streams: [0.8, 1, 0.75], peak: 0.62, ends: [1.2, 0.7], patches: [8, 2], patchKeep: 0.1, pale: [0.85, 0.6, 0.36], gain: 8, glint: 0.25, glintBy: 2 },
  /** The load (SEEN Dec 12, 2026, 5:17 AM MT beside the approved picture: its middle curl holds a solid dark brown mass in its lower arc, with the dark plume streaming from it; ours held brown dust behind the glass, barely seen through it): on the stream that has the dark plume (`RUN.dark.stream`) the film runs on round the curl and holds thick dust there, none before `from[0]` of the curl, `most` from `from[1]` to `gone[0]`, none from `gone[1]` on, in lumps (`lumps` along and round, a lump keeping at least `keep`). A first form, by eye. */
  load: { most: 1.55, from: [0.12, 0.5] as readonly [number, number], gone: [0.7, 0.97] as readonly [number, number], keep: 0.65, lumps: [9, 3] as readonly [number, number] },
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
  wideTubes: 4.4,
  wideLeast: 0.09,
  /** Round a curl the half width is never more than this share of the curl's tightest bend (its radius times its narrowness twice: a curl is narrower across than tall, and bends tightest at its top and foot), so the veil does not fold over itself. SEEN Dec 11, 2026, 11:15 PM MT: by the radius times the narrowness once the two narrower curls' veils folded, a dark Z inside each curl. */
  curlMost: 0.8,
  /** The veil's half width changes by no more than this share of the way gone along the stream, so it narrows into a curl with no step (the step was the Z's first stroke). */
  narrowBy: 0.5,
  /** How far behind the stream's own middle the veil lies, as a share of the box's width (the tube's radius is 0.025 at most). */
  behind: 0.04,
  /** The share of the run over which the dust gathers from nothing at the tail. */
  tailIn: 0.3,
  /** Where on the curl (a share of it) the dust leaves for the plume, and how much of it stays on the glass to the curl's tip. */
  leave: 0.42,
  pastLeave: 0.25,
  /** The plume: its length as a share of the box's width in a wind of `atMph`, the least and most it grows with the wind, its half width at its end (a share of the box's width) and the power it opens by, how it leans off the wind's way (degrees, the way its curl winds), how far it sags (a share of its length), the share of it over which it gathers, how much dust it carries where it is fullest (under 1, so the billows tear it from its root), the power it thins by, and its wave: the wave's height as a share of the way from the curl and the whole waves in a pattern's length. */
  plume: { long: 0.46, atMph: 30, least: 0.5, most: 1.5, wide: 0.2, open: 0.6, leanDeg: 8, sag: 0.14, rise: 0.06, full: 0.85, thin: 1.4, wave: 0.07, waves: 2 },
  /** The billows on the plume: the cells across it at its end (fewer than the veil's, so they are rounder than the streaks along the glass), and the share of its length over which they change from the veil's. */
  plumeCells: 2.5,
  plumeRound: 0.5,
  /** How soft the plume's torn edge is at its end (softer than on the glass: the lead's eye of Dec 11, 2026, 5:09 PM MT read the plumes as brush strokes with dots). */
  plumeSoft: 0.3,
  /** How hard the billows tear the dust (1 leaves the edge a band; more carries the tears to the middle line), and the clump of thick brown dust that stands where the plume leaves the curl: where it is fullest and where it ends (shares of the plume's length), and how much of it is brown. */
  tear: 1.9,
  clump: { at: 0.07, to: 0.5, brown: 0.9 },
  /** The share of its thick brown dust the plume keeps past its clump (SEEN Dec 11, 2026, 10:38 PM MT: three dark brown wedges stood behind the curls like brush strokes, where the picture has pale dust behind them and one dark clump). */
  plumeBrown: 0.3,
  /** The one dark plume (SEEN Dec 12, 2026, 4:05 AM MT beside the approved picture: ours has three like tan fans behind the three curls; the picture has one long dark brown torn mass off the middle stream's curl, the curl furthest downwind, and next to nothing off the other two). The stream `stream` of the glass's three has it: its plume is `long` times the plume's length, carries `dust` of the plume's dust, keeps `brown` of its dark core past its clump, leans `leanDeg` off the wind's way instead of the plume's own lean and sags `sag` of its length instead of the plume's own (under nothing: it rises at its end, as the picture's does after it dips). Its half width at its end is `wide` of the box's width (the picture's is a narrow rope, not a fan), and it leaves the curl at least `root` of the box's width wide to each side, so its clump is a mass under the glass (SEEN 4:40 AM MT: two thin dark streaks stood there). Its curl holds dust (try 11: the plume's wide root alone left the curl empty): the stream's own veil keeps all its dust round the curl to `held[1]` of it, and from `held[0]` of the curl on it is thick brown, `heldBrown` of it, a whole mass not torn by the billows. It is `smoke`, not a veil (tries 4 to 12 drew it with the veil's torn billows, turned over by small ones: SEEN Dec 12, 2026, 4:46 AM MT at full size, bands and knots as in the grain of wood, with square grit): four sizes of billow, each bent by the one before, the greatest carrying it `sweep` of its half width across itself; it shows from `from` to `to` of its dust and the billows' lift together, the billows lifting by `tear`, so it has torn wisps and no outline; from `core` of that on it is its dark core, which returns `deep` of the thick brown's light and is thinned by its middle billows to `least` of itself (try 15 was hard dark blots with a rim, ink; try 14 one even slab), and its thin edge is the cloud's lit gold and hides `thin` of what is behind it. The other two are `lesser`: `long` times the length and `dust` of the dust. A first form, by eye. Since Dec 12, 2026, 7:30 AM MT (SEEN beside the picture with the load on the curl, `HEAP.load`: the plume left the curl above the load and apart from it, and stood pale tan, its core keeping a third of the bright gold whatever `deep` was): it leaves the curl at `leave` of it, where the load lies, not at the plume's own `RUN.leave`; `least` is 0.8 (was 0.45), `core` 0.22 (was 0.35), `to` 1.1 (was 1.3) and `deep` 0.16 (was 0.6), so the core is dark brown and pours out of the load. Since Dec 12, 2026, 10:20 AM MT (SEEN beside the picture: ours a short level strip of round brown blots in a pale box with a straight side, ending short of the frame; the picture's one long winding torn strand that widens and reaches the frame's side): `long` 2.1 (was 1.5), `wide` 0.26 (was 0.13), `leanDeg` 14 (was 7), `sag` -0.34 (was -0.2); its billows are long along it and narrow across it (the shader's sizes: 3, 6, 12 and 24 cells along where 6 to 48 stood), `sweep` 0.7 (was 0.5) and `tear` 2.4 (was 1.6); it ends softly before its card's sides and its own swept sides do (`feather`: the share of the way in over which it comes to be whole, from the card's side and from its own); its dark core keeps to a band about a line `under` of the half width under its middle (`band`: where it begins to end and is gone), so pale dust stands to each side of the dark strand; `core` 0.24 and `deep` 0.1. WHERE TYPE STANDS (`word`; the lead's row 560, Dec 13, 2026: MEASURED by the type judge at 1 PM on Desktop, the plume's lit gold passed behind the hours and the readings, WIND on 0.154 of 0.141 at frame 930, 6 PM on 0.163 and 7 PM on 0.152 at frame 600): it gives up `word` of its light where type stands (the shade's own word of where type stands, with its wide fall) and hides as much as it did, so no edge of a panel stands in it. At 0.5 the three read under their inks' limits (MEASURED 5:27 AM MT: 0 red of 179 at frame 600; at frame 930 the one left is iPhone's WED on the sea's glint, the water's and the sky's). A first form. */
  dark: { stream: 1, leave: 0.56, long: 2.1, dust: 1.15, brown: 0.95, leanDeg: 14, sag: -0.34, wide: 0.26, root: 0.035, held: [0.25, 0.85] as readonly [number, number], heldBrown: 0.95, smoke: { sweep: 0.7, tear: 2.4, from: 0.2, to: 1.1, core: 0.24, least: 0.8, thin: 0.7, deep: 0.1, feather: [0.6, 0.5] as readonly [number, number], band: [0.3, 0.85] as readonly [number, number], under: 0.2, word: 0.5 }, lesser: { long: 0.7, dust: 0.45 } },
  /** The cloud: the wide soft dust the wind brings round each stream's run (a first form, by eye on the approved picture: gold wisps far wider than the glass, from upwind of the tails). Its half width and how far upwind of the tail it begins (shares of the box's width), the share of its width it has where it begins, the steps of that reach, how much dust it carries where it is fullest, the share of the run over which it is gone at the run's end, its billows' cells across, the share of its dust its thinnest billow keeps, how much of what is behind it its thickest place hides against the veil's, and how many times the thin dust's light it returns (the picture's wisps are paler gold than the air behind them). It is not torn as the veil is: it is as thick as its dust, fullest at its fullest dust in a gust (`full` times one and `DUST_EVENTS.gust.more`), so it comes from nothing evenly over its whole reach and has no front (the lead's term of Dec 11, 2026, 6:00 PM MT: no upright line at its upwind end). Its billows are the veil's pattern at the cloud's size, whose cells are a quarter of the box long: they lean with the wind by `lean` cells from the cloud's middle line to its edge, a second billow bends them by `bend` cells, and they are drawn out by `tear` (less than the veil's), so no cell's wall stands upright. Thicker, Dec 11, 2026 (its WRONG FIRST of 6:41 PM MT: far too faint against the picture): its dust rises evenly, not by an eased step, over a reach nearly twice as long (`before`), and comes in by `streaks` long streaks across it, the first and the last `reach` of its dust apart, so where there is little dust a few streaks carry it and its upwind end is streaks of unlike length, never a line across the wind; so it can hide more (`cover`, against the veil's thin dust) with no wall. Upwind of the tail it turns from the tail's own slant to the wind's level way over `turn` of its reach (its WRONG FIRST of 7:30 PM MT: the streaks came in at the tails' slant, as if falling from the upper left). Gold and in threads (its WRONG FIRST of 7:52 PM MT: pale tan soft smudges where the picture's dust is sunlit gold in fine wisps): its matter is `gold`, not the veil's tan, and its dust lies in `threads` fine lines across it, long with the wind and bent `wind` cells by the billows, each thinner the greater `fine` is, with `between` of the dust gone between them. By eye. */
  cloud: { wide: 0.17, before: 0.6, narrow: 0.6, steps: 12, full: 0.66, endsBy: 0.4, cells: 2.2, least: 0.25, cover: 1.7, light: 1.25, lean: 0.9, bend: 1.1, tear: 1.3, streaks: 7, reach: 0.7, turn: 0.5, threads: 9, wind: 2, fine: 2, between: 0.65, gold: [0.95, 0.42, 0.1] as readonly [number, number, number] },
  /** The bank (the picture's dust is one mass under the three streams, from far upwind, sweeping up to the curls; ours stood only round the tails, SEEN Dec 11, 2026, 8:56 PM MT): `cards` more of the cloud's own cards under the lowest stream, each `apart` of the cloud's half width under the one before upwind of the tail and back on the stream's own line by the run's end, begun `before` times as far upwind, each with `dust` of the dust of the one before. Each has its own row, so no two wear one pattern. A first form, by eye. Its body (its WRONG FIRST of Dec 11, 2026, 9:52 PM MT: thin gold threads where the picture has one lit mass with a dark side under it): `body` is the share of the thinner dust between its threads that is filled in, so it reads as a mass and the streams' own clouds keep their threads; `weight` is how many times the cloud's cover it has; `shade` is the share of its light its under edge keeps, falling from `shadeFrom` of the way from its middle line to that edge, the mass's own shadow on its far side from the sun. Thinner, Dec 12, 2026 (SEEN 3:40 AM MT against the wall behind it: one pointed gold mass with a V's point under the glass, where the picture's dust is strands with the dark showing through them): `dust` 0.9 to 0.6, `body` 0.55 to 0.25, `weight` 1.3 to 1. */
  bank: { cards: 2, apart: 1.1, before: 1.6, dust: 0.6, body: 0.25, weight: 1, shade: 0.55, shadeFrom: 0.2 },
  /** The wall (SEEN Dec 12, 2026, 2:45 AM MT beside the approved picture: ours is one even tan from edge to edge; the picture's air is a dark brown wall of dust at the lower left, in its own shadow, that gives way on a leaning torn line to pale lit dust at the upper right, and the gold strands run in front of the dark). One upright card behind every other card of the run, in the glass's own frame: from `x` and `y` (widths of the box from its middle; far wider than any frame, so no edge of it is seen), its own `row`. Its measure is the frame's height at the glass (try 4 measured it in the box's widths: on iPad and iPhone, where the box is small in the frame, the line stood as a thin pale rope): its dust stands left of a line that crosses the box's middle height at `at` frame heights right of the box's middle and leans `lean` left for every one up; billows `cells` to a pattern `pattern` heights long tear the line by `tear` heights, and the pattern travels `laps` whole lengths a cycle with the wind (whole, so the loop closes). The dust comes in over `soft` heights. Its light is from the upper right: the dust is read again `step` heights toward `toLight`, and where that place is `deep` heights past the line the dust is in its shade (the thick brown, lit `shade` times, from `forms[0]` to `forms[1]` of that by the finest billow, so the dark mass has forms in it); short of it, it is the lit fringe (its matter `fringe`, lit `lit` times), so a billow's shoulder toward the light is lit wide and a fold away from it is dark to its edge (try 3 lit a band of one width along the line: an orange ribbon). It hides from `thin` to `thick` of what is behind it, and ends under the horizon over `foot` heights, so it stands on the far sea as a haze and the sea stays (try 6 ended it at the sea under the glass: SEEN Dec 12, 2026, 3:40 AM MT in the close-up, the whole near sea at the left was hidden under flat brown). The line's other side is left as the sky stands (tries 2 and 3 laid a pale lit veil there as the picture has: MEASURED Dec 12, 2026, 3:02 AM MT, the type judge on Now at Desktop then read 8 runs under 3 to 1 over it, the lowest 2.37, where main had none under 3.91; the type holds, the veil is gone). A lull does not thin it (SEEN Dec 12, 2026, 3:35 AM MT: at the lull's clearest half the wall was gone and the whole frame's light changed; the lull clears the glass, MOTION 3.15, not the air). `lit` is held where the type over the fringe keeps 3 to 1 (at 16 the judge read 2.46 on iPhone's date line). A first form, by eye. The air past the line (SEEN Dec 12, 2026, 8:25 AM MT, the film's close-up with this run not drawn: the sky behind the glass is level strata from edge to edge, like marble; the picture's air there is soft pale billows): `air`, pale dust in the wall's two widest billows right of the line, how much it hides, its light on a billow's far side and on the side facing the light, the gain of that, and its matter. By eye.  Where type stands (`word`; MEASURED by TYPE, Dec 12, 2026, 10:41 AM MT, at the judge's own frame 600: the wall travels, and where its lit fringe came behind iPhone's place block the date read 2.92 to 1; every read of this seat had been at frame 930, where the fringe stood elsewhere): the blocks' own nearness at a pixel (the shade's own word of where type stands, read in ./shaders.ts and nowhere here; 0 to 1, with its wide fall and no depth in it) turns `fringe` of the lit fringe there to the wall's shade, and the air past the line gives up `air` of its light there, whatever the frame and whatever the sky behind asks. So the pale dust is no ground for type at any place in the loop. The first form had `fringe` 1 and `air` 0.5 (MEASURED the date 5.31 to 1; SEEN 11:07 AM MT a dark brown patch behind iPhone's hero, the wall's own line its edge); at 0.6 and 0.4 the date reads 3.92 to 1 at frame 600 and no patch stands. THE FRINGE DIMS, IT DOES NOT TURN TO SHADE (Dec 13, 2026, 4:26 AM MT; the lead's D1047: with the upper edge soft, iPad's date stood on the lit fringe, 0.126 of 0.115 at frame 930 and 0.136 at frame 600, and iPhone's mph on 0.111 of 0.109 at frame 600; SEEN with the type hidden at frame 600 on iPad: a fold of the line turned to shade behind type was a dark blot there, the one D1005's term 4 names): `fringe` is now the share of its own light the lit fringe gives up where type stands, as `air` is the air's, and no part of it turns to the wall's shade. Three tries at frame 600 on iPad (the date on 0.103 with 0.3 turned and 0.55 given up; on 0.080 with 0.6 and 0.5; on 0.087 with none turned and 0.65 given up, the folds softest). THE LEAD'S RULING (D1066, Dec 13, 2026, 4:36 AM MT): the fringe gives up 0.8 and the air 0.7 (MEASURED in the old form at air 0.7: the tab pills, the units and the date pass on three sizes; the air wholly given up was a dark patch about iPhone's readings, and that is refused). `pxLeast` is the least device px a CSS px the pixel's place is divided by. Its billows (`tile`; SEEN Dec 12, 2026, 1:47 PM MT in the close-up: the dark mass read as a rock cliff, a hard upright edge with square steps, and the air past it as level blocks, because its billows were square cells of value noise): they are read from the vapour's own tile of billows, the one every cloud reads, never a second one. A pattern is `cells` over the tile's widest period of tiles, a whole number, so the pattern that travels whole lengths a cycle is the one it began with; the widest billow is the tile's body there, the two finer ones its body and its grain `fine` times finer (whole), read `deeper` into the tile from `seed` and bent `bend` of a tile by the widest. A channel's level is `gain` times its distance from its middle (`mid`: the body's, the grain's; the tile's own medians, measured). The line is torn by `tear` shares of the three, widest first (they sum to 1; the first form had 0.45, 0.3, 0.25 and stood as crumbs and islands), and the forms in the shade are `grain` of the grain and the rest the second billow (all grain: crumbled rock). With them `soft` 0.08 to 0.32 and `deep` 0.2 to 0.3: the mass ends in soft dust, not on an edge. By eye. Its foot (`low`; the lead's rows of 3:29 PM MT, Dec 12, 2026: the mass stood dark down to the horizon with an upright side near the frame's middle, where the picture has pale dust along the sea under the dark): from `rise[0]` frame heights over the horizon down, `share` of the mass is the air's own pale lit dust (the same matter and light the air past the line has, with what it gives up behind type), none of it from `rise[1]` up, eased between, and the two wide billows move that height by `tear` heights, so the dark ends over the sea on a billowed line and not on a level one. By eye. THE FOOT WARM AND LIT (the lead's D690, rows 1 and 2, Dec 12, 2026, 6:47 PM MT: SEEN beside the picture, ours "a cool even haze that reads nearer fog than dust", and the pale foot cut the dark mass off from the sea in the left third): the foot's dust is the wall's own amber (`fringe`), `shade` on a billow's far side and `lit` on the side that faces the light, by `gain` times the two billows' difference, so it rolls; the air past the line takes `air` of it there, so the foot is one matter across the line. Under the frame's left it stands lower: `left` of its height at `from` frame heights right of the box's middle and left of that, whole from `to`, so the dark mass comes down toward the sea in the left third. Three tries by eye (lit 13 read as cream cumulus; 8 pale; 5 amber). ONE PLUME (the lead's D718, 7:15 PM MT the same day: the amber foot's colour was the picture's light, but its form, "an even row of small amber lumps with dark gaps", read as cut-outs; the picture's foot is one near-black mass with one golden plume rising and spray at the left). FOUND with the foot painted red: the lumps were not the foot's line but its light, `gain` 5 driving the billows' two sides to `shade` or `lit` with nothing between. So the low foot is now a soft dim band (`rise` 0 to 0.1, `shade` 1, `lit` 2, `gain` 1.2), the wall's own shade is lower and it hides more (`shade` 1.1 to 0.4, `thick` 0.92 to 0.96), and `plume` is one soft density that rises out of the band: at `at` frame heights right of the box's middle, `wide` half across at its top and `spray` times that at the sea, leaning `lean` of the height it rises, gone at `tall`; `high` its share of the foot at its middle, `wisp` how far the grain's form thins and thickens it, `lit` its light and `gold` its own matter (deeper than the fringe's: the pale sky shows through the mass and greys the fringe's amber). Nine tries by eye. THE UPPER EDGE SOFT (the lead's D1005, term 4, Dec 13, 2026, 3:09 AM MT: with the wall's shade at 0.4 "the hard dark blots at the upper edge of the dark mass" behind the temperature; SEEN at 3 to 4: small folds of the torn line, dark to their own edge, islands in the pale air): `soft` 0.32 to 0.5 and `deep` 0.3 to 0.5, so the dust comes in over a wider way and a fold is in shade only farther past the line; its rim is lit dust and the mass ends in soft dust. Five tries (soft 0.5 or 0.7 alone left the blots; deep 0.5 alone left their edges; 0.7 with 0.6 paled the ground behind the place's name). */
  wall: { row: 20, x: [-9, 9], y: [-9, 9], at: 0.13, lean: 0.55, cells: 4, pattern: 0.9, laps: 1, tear: 0.44, soft: 0.5, deep: 0.5, step: 0.07, toLight: [0.6, 0.8], lit: 10, shade: 0.4, thin: 0.6, thick: 0.96, foot: 0.05, fringe: [0.92, 0.55, 0.24] as readonly [number, number, number], forms: [0.65, 1.6], air: { hides: 0.85, shade: 5.5, lit: 9, gain: 2.2, pale: [0.9, 0.68, 0.44] as readonly [number, number, number] }, word: { fringe: 0.8, air: 0.7 }, low: { rise: [0, 0.1] as readonly [number, number], share: 0.85, tear: 0.1, left: 0.6, from: -0.3, to: 0.1, air: 0.7, shade: 1, lit: 2, gain: 1.2, plume: { at: -0.7, wide: 0.03, lean: 0.3, high: 1.1, tall: 0.26, wisp: 0.5, lit: 9, spray: 2.5, gold: [1, 0.46, 0.1] as readonly [number, number, number], core: { tall: 0.06, narrow: 3, gain: 1.5 }, grains: { cell: 0.0016, most: 0.75, across: 1.5, tall: 0.17, size: [0.3, 0.46] as readonly [number, number], lit: 16, rise: 200, ease: 0.25, tone: [0.2, 1.5] as readonly [number, number], whole: 0.55 } } }, pxLeast: 0.0001, tile: { gain: 2, mid: [0.686, 0.502] as readonly [number, number], bend: 0.12, fine: 2, seed: 0.37, deeper: 0.5, tear: [0.55, 0.35, 0.1] as readonly [number, number, number], grain: 0.25 } },
  /** The grid: steps of the run, of the curl and of the plume. */
  cut: [24, 28, 20],
  /** The second size of billow goes this share of the first's whole patterns in a loop (whole, never none), so the billows change as they run. */
  drift: 0.5,
  /** Its matter where it is thin: the tan dust's colour (linear, before the light), and how many times the fills' light on a facing it returns (the fills alone return about a tenth of the dust sky's own light, SEEN Dec 11, 2026). Warmer and lighter, Dec 11, 2026, 9:30 PM MT (the veils stood a dull tan beside the gold cloud: albedo was 0.86, 0.5, 0.2 and gain 8; the cloud's `light` fell from 2 to 1.25 with it, so the cloud is lit as it was). By eye. */
  albedo: [0.92, 0.46, 0.14],
  gain: 13,
  /** Its matter where it is thick: the brown of the heap's own dust, and its light the same way. By eye on the approved picture: darker than the air behind it. */
  brown: [0.46, 0.25, 0.1],
  brownGain: 2.8,
  /** How much of what is behind it the thickest place hides, the least share of that a thin place keeps, and how soft the torn edge is (in the billow's own measure, 0 to 1). */
  dense: 0.95,
  thin: 0.4,
  soft: 0.16,
  /** The grain: grains along and across one cell of the first billow, the share of them that are dark specks, how much a speck hides, how dark the darkest grain is against the palest, and how many times as many grains lie across the plume's end as across the veil (the plume is that much wider, so a grain stays as small as it is on the glass), the share of the dark specks the plume keeps at its end, and a speck's width as a share of its cell's, the least and the most (it is round, not the cell's square). */
  grain: { along: 70, across: 9, specks: 0.07, hides: 0.8, dark: 0.75, plume: 2.4, plumeSpecks: 0.3, round: [0.55, 1] },
  /** The specks: the share of them that are pale grains of the dust's own gold, not dark grit, and how many times the veil's light a pale grain returns (it glints). SEEN Dec 11, 2026, 11:40 PM MT: every speck was dark and they stood even, like pepper; the picture's grains are fine, pale and few, with dark grit only by the clump. */
  speck: { pale: 0.7, glint: 1.7 },
  /** The veil is threads too, as the cloud is: threads across it, how thin a thread is (more is thinner), the share of its dust that is gone between threads, the least share of its cover a grain keeps against the fullest (the grain's own unevenness), and the share of its thick brown dust the veil along a tail keeps (the picture has dark brown at the clump and off the lower curl, none along the tails). SEEN the same hour: in a gust the veil stood between the tails as one flat sand panel with dark smears like brush strokes. */
  veil: { threads: 5, fine: 1.4, between: 0.5, grain: 0.85, brown: 0.35 },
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
  /** The heap is fed and shed at the same rate (MOTION 3.15, Supporting): on the top stream each slot goes into the heap and the same slot leaves the heap's crest, so as many leave as come. The share of that slot's way that is on the glass (the rest is its flight off the crest); how high on the heap it leaves, as a share of the heap's greatest height; the flight's length downwind, its rise and its fall as shares of the box's width; the share of the flight over which it comes out of the heap; and how many times its size on the glass it has in the flight (the picture's loose grains off the heap are its largest). */
  shed: { onGlass: 0.6, from: 0.7, fly: 0.22, rise: 0.06, fall: 0.07, out: 0.1, size: 1.4 },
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
  /** `gust` ("x 1.5 for 3 beats, the plume lengthens"): the stream's speed against its own, the beats it lasts, the share of it the speed rises over and falls over, how much longer the plume stands at its fullest (a share of its length), and how much more dust runs then (a share of the dust: the torn edges fill). */
  gust: { name: 'gust', speed: 1.5, beats: 3, ease: 0.25, plume: 0.4, more: 0.5 },
  /** `lull` ("x 0.5 for 4 beats, the glass shows clear"): the same, and the share of the dust on the glass that is gone at its clearest. */
  lull: { name: 'lull', speed: 0.5, beats: 4, ease: 0.25, clear: 0.5 },
} as const;
