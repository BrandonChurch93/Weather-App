// Named settings of the sea, the rings and the crowns.

export const RINGS = {
  speedMS: 0.26, // front speed, real: MOTION 2.2 (0.23 to 0.30)
  // per class (under 1.2 mm, 1.2 to 2 mm, 2 mm and over): crests, reach m, life real s, height m
  crests: [3, 4, 5.5], reachM: [0.05, 0.2, 0.5], lifeS: [1, 2, 3.2],
  // A ring's height by its drop's size: heightAtM at a drop of heightAtMm, growing with the size to the power
  // heightPow, and never over heightMostM. FITTED to approved Desktop 01 Now (D132: the picture's rings are a few
  // broad soft ripples, ours were fine even circles like a target). The rain shows many more drops than MOTION 2.2's
  // table counts, and with one height a class every one of them drew a train as clear as the next. What a drop
  // brings to the water grows with its volume (the size cubed), so the rare large drops raise the few trains that
  // are seen and the many small ones add up to a soft grain.
  heightAtM: 0.0005, heightAtMm: 2.0, heightPow: 3.0, heightMostM: 0.003,
  // A train is clearest as it starts and sinks into the sea's own grain as it spreads: besides the fall with the
  // square root of the radius, its height falls by 1/e in this many real seconds. FITTED to Desktop 01: its trains
  // are clearest out to about 0.13 m and lost by twice that, which the front reaches in a second; without it the old wide rings of every
  // large drop stood round the whole rain as one target.
  fadeS: 0.9,
  // FITTED to approved Desktop 01 Now, and over MOTION 2.2's 1 to 2.5 cm (the picture is the look, D132: a few
  // broad soft ripples): seen from 0.1 m over the water a crest 2.5 cm from the next stands 3 to 5 pixels from it at
  // 2816 x 1584 and the train read as thin even lines; the picture's crests stand about 10 pixels apart.
  crestGapM: 0.04, squareM: 2.0, // METHOD 3: the 2 m square
  // The classes' edges and the smallest drop that starts a ring, mm (MOTION 2.2's table: 0.5, 1.2 and 2 mm).
  classMm: [1.2, 2.0], fromMm: 0.5,
  // The stamp is no wider than the ring's front, plus this many texels of the rings' texture.
  stampPadTexels: 2,
  // The front's radius as the drop lands, m (the size of the hit).
  frontStartM: 0.004,
  // The ring's crests are tightest at its front. Where the wave turns by more than fineRad[0] radians across one
  // texel of the rings' texture it begins to fade, and is gone at fineRad[1] (a texel can carry half a turn, pi).
  fineRad: [1.0, 3.0],
  // The same for the frame: seen from low over the water a crest that runs across the view is squeezed many times
  // over. Where the wave turns by more than seenRad[0] radians across one pixel of the frame it begins to fade and is
  // gone at seenRad[1]: drawn finer than that it stood as thin hard lines and speckle (D106, D116: the speckle).
  seenRad: [0.8, 2.0],
  // The stamp's texture, px a side, at the drawn width the layout's picture has (sizeAtWidthPx: 2816, 2388 and 1179
  // px). Drawn narrower, the texture follows the drawn width down to sizeFloorPx and never passes sizePx
  // (./rings.ts, ringSizePx; D183: one stamp draw cost 1.2 s whatever the frame's size, MEASURED by the world's
  // builder and by the water's). A texel of the stamp then covers as many pixels of the frame as it does at the
  // picture's size, so a crest the frame can show is a crest the stamp can carry. The low tier's stamp is lowSize
  // of the side.
  sizePx: { desktop: 1024, ipad: 512, iphone: 512 },
  sizeAtWidthPx: { desktop: 2816, ipad: 2388, iphone: 1179 },
  sizeFloorPx: 128, lowSize: 0.5,
  // The train's length grows from half to whole in this many real seconds after the drop lands.
  growS: 0.25,
  // The stamp is a flat ring of this many sides from the train's tail to its front (./rings.ts, ringStampShape): the
  // calm disc inside a spread ring is not drawn, and a ring whose tail has passed its reach is not stamped at all
  // (ringSpentS). Both leave out only texels that added 0 (D163: one stamp draw was 1.1 to 1.2 s of a Desktop frame).
  stampSides: 8,
  // LAB r25 (not on main): the few rings one can follow. A drop of `fromMm` and over whose landing the eye sees clear
  // of every plate standing before it rings boldly instead of as the tree's train: nothing where the landing lies
  // within clear[0] of a plate's radius of that plate's column (its icon's width), whole from clear[1] of it. Each drop
  // by its own place alone: no pick among drops, no state, no clock. The bold ring is an oval on the water, `alongView`
  // times longer along the view than across it; `crests` crests `gapM` apart (the train does not grow) leave the
  // splash with their front at `startM` and are gone at `reachM` across the view, by `lifeS` real seconds (fading
  // from `fadeFrom` of it). `slope`: a crest's steepest face, the same all the way round, but that a face turned to
  // the eye never slopes along the view by more than `faceMost` (steeper, it gave back the sea under the sky's foot
  // and stood under 0.4 of the sea beside). `lit`: the light on a crest's top, as a share of the sea there, `ridge`
  // how narrow; the whole ring rising from nothing over its first `riseS` real seconds. `flat`: the train's first and last shares
  // over which its crests rise and fall.
  bold: { fromMm: 2.5, clear: [0.7, 1.05], startM: 0.04, /* LAB fit 2e (over 0.008): the ring leaves the splash's rim, not its point */ reachM: 0.11, crests: 1, gapM: 0.045, lifeS: 0.45, fadeFrom: 0.55, slope: 0.08, faceMost: 0.018, /* LAB fit 2c (over 0.05): the dark face at half */ alongView: 4.5, lit: 0.55, ridge: 1.0, riseS: 0.033, /* LAB fit 2e: no pop. The whole ring rises from nothing over its first 8 frames of the film (0.033 real s at the rain's time scale of 0.25); in place of the young ring's boost (fit 2c, 2d) */ flat: [0.15, 0.85], breadth: [0.5, 0.012], narrowLit: 1.5 /* LAB fit 2d: the crest's breadth as a share of the front's distance out, from this floor (m), `gapM` at most; its light up to this much more while narrowest */ },
};

// The rings at the feet of what stands in the sea (kit/spec/MOTION.md 7.4: small rings at each pillar's foot; 2.2,
// Scales: one soft packet), made by the rain's ring maker (./feet.ts). `parts`: the parts of the stage's frame whose
// objects are such feet, each by its box (its place, and half its width as the rim). `most`: the feet a frame can
// bring. `perLoop`: the packets a foot sends a loop (two a beat). The packet, as RINGS has it for a drop's class:
// `crests`, `reachM` (from the foot's axis), `lifeS` real, `heightM` by layout (as a ring's at 1 cm, before its fall
// with the radius), `crestGapM`, `fadeS`. Fitted to approved 03 (the lead's ruling of Dec 7, 9:24 PM MT): few broad
// soft crests that read as a swell, not as bright hairlines, at the picture's level on each layout. `dark`: the
// hollow standing about the rim (approved 03: the water is dark where it meets the glass), a landing's hollow
// (HOLLOW) that never fills: `reachM` its radius from the foot's axis (the pillars' rim is at 0.05 m), `depth` the
// share of the light it takes at its middle, `soft` the share of its radius its edge fades over, `toward` how far
// its middle sits toward the eye, as a share of its radius, `fillS` the seconds a landing's hollow of this depth
// would take to fill (no foot leaves the sea, so long).
export const FEET = {
  // The detail pages' sculptures (approved Desktop 04 to 07: rings on the water round the Wind's and the Pressure's ring's
  // lower point, under the Humidity's drop and at the two feet of the Sun's arch; Brandon, Dec 9: the water does not
  // react). ends: a part made of pieces in a line stands on its first and last piece only. rimM: a part that hangs
  // over the water on a point rings from that point's rim (m) and stands in no dark. far: the parts whose packet is
  // the far one (point): it reaches reachTimes as far as a pillar's, lives lifeS, stands tallTimes as tall and fades
  // over fadeS, read off approved 04 and 05 where the rings cross a third of the picture. First form: the rings are
  // finer and more even than the picture's.
  parts: ['pillars', 'instrument-ring', 'drop', 'arch'], ends: ['arch'], far: ['instrument-ring', 'drop', 'arch'], rimM: { 'instrument-ring': 0.012, drop: 0.012 } as Record<string, number>,
  // tallTimes by the layout: the iPad's near packet is tall already (heightM), and twice it rings hard under the point.
  point: { reachTimes: 5, lifeS: 3.9, crests: 2, tallTimes: { desktop: 2, ipad: 1.2, iphone: 2 }, fadeS: 2.2 },
  // The share of the rings' square inside its soft edge (the sea's read fades the square's last 6 % on each side,
  // ./shaders.ts): the feet's square is so wide that every foot's reach ends inside it (./feet.ts, footSquare).
  squareEdge: 0.88,
  most: 7, perLoop: 16, crests: 2, reachM: { desktop: 0.2, ipad: 0.2, iphone: 0.12 }, lifeS: 1.2, heightM: { desktop: 0.0055, ipad: 0.013, iphone: 0.009 }, crestGapM: 0.07, fadeS: 0.9,
  dark: { reachM: 0.06, depth: 0.6, soft: 0.5, toward: 0.2, fillS: 1e4 },
};

// D227, the hollow under a landing: the water's own, drawn in the ring's stamp from the rain's `landings` and
// `sinceLandS` only (D88: no second mechanism), as agreed with the rain's builder. A soft dark disc under the hit
// while its crown stands: `baseTimes` the crown's base (`CROWN.lowR`, `CROWN.tallR`, their larger ends) is its
// radius, soft over its outer `softShare`, `depth` the share of the water's light it takes at the hit, fading to
// none over `CROWN.lifeS`, for drops of `CROWN.fromMm` and over; `towardEye`: how far its middle sits toward the
// eye, as a share of its radius (the rain's builder's eye on Desktop 01 Now: the dark sits a little toward the
// viewer of the splash). STATED shape, not yet measured against the picture.
// `close`: with the camera come close (`WATER.closeNear`, the nearness the sea and the crowns read) the burst stands
// `CROWN.close.wide` times as wide, and the approved Rain picture has a dark oval under every crown, wider than the
// crown itself (by the eye about 100 px under a crown of 70, at 2816 wide), where ours had none to see: the hollow
// is `times` as wide there and stands `lifeTimes` the crown's life, going out evenly. It never outruns the ring's
// own front (the stamp ends there). On a screen the nearness is 0 and the hollow is the old one to the bit.
export const HOLLOW = { baseTimes: 1.5, softShare: 1 / 3, depth: 0.6, towardEye: 0.5, close: { times: 8, lifeTimes: 3 } };
export const CROWN = {
  lifeS: 0.11, // real: MOTION 2.2 (20 to 110 ms)
  // The crown is a small burst from the hit (the lead's rulings D107 and D117): a few tall uneven blobs of broken
  // water that stand at the hit, and a fine spray of beads about and over them. No flat disc. Desktop 01's bursts
  // read 23 px wide and 33 px tall at 2816 wide (tests/rain-measure.mjs --crowns), about 16 by 22 mm.
  // `lowR`, `tallR`: the half width in metres of the hit's broken water, for a low and a tall crown: a blob is a
  // share of it wide. `lowH`, `tallH`: the height in metres the highest beads rise to (MOTION 2.2's numbers for the
  // tall crown).
  lowR: [0.0015, 0.0025], lowH: [0.02, 0.03], tallR: [0.002, 0.003], tallH: [0.03, 0.04],
  // With the camera come close (`WATER.closeNear`, the same nearness the sea reads): the lead's order of Dec 6,
  // 1:31 AM MT, from the rain's builder's measure on the close-up (frame 240, rows 1410 to 1500, x 900 to 1900):
  // the picture has 8 to 10 crowns on one line, 60 to 100 px wide and 40 to 60 tall; ours were small pale blobs
  // scattered. `wide`, `tall`: the burst's parts stand this many times as far apart and as high, about its hit, which
  // stays where the drop lands; `part`: each blob and bead is this many times its size (the card is as tall as
  // `tall`, so `tall` is never under `part`). `lineM`: only the drops that land within this far of the rain's own
  // place, toward or away from the eye, raise a crown: the picture's stand on one line. On a screen the nearness
  // is 0: the burst is the old one to the bit and every drop of `fromMm` raises its crown.
  // MEASURED on the close-up, frame 240 (tools: a patch is light over the band's median by 60 of 255, joined over
  // 6 px): picture 52 patches, widest 308 px, tallest 78; before 52, 87, 73; with wide alone as a magnifier (2.5,
  // 1.6) fat pale blobs, worse by the eye, not kept; spread alone (3, 1.6) too thin; these numbers 53, 68, 61,
  // and by the eye about nine crowns on one line. STILL UNLIKE the picture: its crowns are fine warm broken
  // water with dark water round them and their streaks below; ours are pale blobs.
  // THE LEAD'S RULING of Dec 7, 2026, 5:37 AM MT, on rainbow's close-up beside the picture: the bursts stand twice
  // as wide and nearly twice as tall about their hits, their parts half as large again, on a line a little
  // deeper. MEASURED on the close-up, frame 240, the share of the line's box (x 900 to 2000, rows 1380 to 1480)
  // lighter than its median by 60 levels: picture 0.044, before 0.021, these numbers with the burst's below 0.036.
  // STILL UNLIKE: the picture has one unbroken line of broken water (the count of landings at a moment is the
  // rain's), a dark ridge under it and long bright images below.
  close: { wide: 6.0, tall: 3.2, part: 2.6, lineM: 0.05 },
  // The crown's own light, through light(): the share of the sun a bead's glint shows (a splash is white where the
  // low sun strikes it), the share of that the dimmest bead still shows (a bead of spray is a ball of water: it
  // throws a glint of the sun from wherever it stands), and the share of the sky's fills the broken water scatters.
  sun: 3.5, sunAll: 0.45, sky: 8.0,
  // The sun's glint on a blob or a bead (the picture's crowns are pale broken water with small warm glints, not flat
  // white): `wide`: the glint's radius as a share of the part's own; `at`: where it stands from the part's middle,
  // toward the sun's side and up, as shares of the part's radius. Outside it the part shows `sunAll` of the sun.
  glint: { wide: 0.55, at: [0.3, 0.25] },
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
  // the middle of its place, as a share of the place; `warm`: the most of the sun's glint a bead of the plume shows
  // (the plume is pale, with a warm bead here and there: all glint, it read as a cloud of orange dots).
  burst: {
    // THE LEAD'S RULING of Dec 6, 11:16 AM MT (from thunderstorm's close-up and the approved Rain With a Rainbow,
    // box x 900..2000, y 1360..1560): in both pictures a landing is one or two small bright jets standing on a short
    // dark ridge, with fine bright specks of 1 to 3 px flung about them in a band along the water's line, a few
    // higher. No blob in either. So for every rain: the beads a quarter of their old size (0.0006 to 0.0012 m) with
    // a hard edge (`hard`: the share of a bead's radius inside which it is whole) and never under `leastPx` of a
    // pixel in radius (a bead under a pixel greys out); their rise 0.55 of the old; the fine spray's field twice as
    // fine each way, `share` of its places at the water's line holding a bead and `high` of that above `low` of the
    // crown's top speed (least and most: a few are flung higher), bright (`cover`); and the tall blobs become the
    // jets: two, thin (`blobWide`) and tall (`blobTall`).
    // The same ruling of Dec 7, 5:37 AM MT, for every rain: the jets taller and thinner, standing apart about the
    // hit and hardly rising (thin fingers at the water's line, the picture's), their edge more uneven; the beads and
    // the spray's beads two thirds of their size (on a screen `leastPx` rules them, so only the close view tells);
    // the spray a little denser (`cellMS` 0.035 to 0.03, `share` 0.75 to 0.8) and no more: at 0.02 and 0.9 the
    // bursts on Desktop Now ran into one even belt of specks (17,783 pixels of the crowns' rows moved by over 8
    // levels; with these 1,072), where the picture has separate bursts with dark water between.
    parts: 8, blobs: 2, outMS: [0.04, 0.15], upShare: [0.33, 0.52], highShare: 0.3, highUp: 0.44, highMost: 0.55, highOut: 0.5,
    sizeM: [0.00016, 0.0004], tilt: 0.5, dim: 0.5, most: 0.95, hard: 0.55, leastPx: 0.75,
    // Row 503 (the lead's ruling D1312; tests/water-crown-reach.test.ts): the thrown beads and the fine spray are whole where the frame's height takes in under the first of
    // these metres of the world at the landing, and gone from the second. Desktop Now takes in about 1.1 m there and
    // its approved screen shows the specks; iPad and iPhone Now take in over 1.55 m and theirs show none.
    sprayFrameM: [1.3, 1.55] as [number, number],
    fine: { cellMS: 0.03, share: 0.8, high: 0.08, low: [0.15, 0.4] as [number, number], outMS: 0.18, sizeM: [0.00014, 0.00036], cover: [0.15, 0.95], stray: 0.5, warm: 1.0 },
    blobWide: [0.14, 0.3], blobTall: [2.5, 5.5], blobOutMS: 0.08, blobUp: [0.02, 0.12], blobApart: 1.2, uneven: 0.6, blobFade: 0.5,
  },
  // The share of light()'s nearby lights the broken water shows while a flash runs (the pipeline sets `uCrownNear`
  // to this then and to 0 otherwise, as it does the glass's `nearLine`: so no trace of the week's suns, which stand
  // in `nearby` too, is in a crown). The flash's own level is low on purpose (LIGHTNING.rgb, D11) and each seat that
  // is to brighten shows it by its own share, large for it. By eye on thunderstorm's close-up. It was 60: MEASURED
  // Dec 6 at frame 1320 of the close-up, the brightest 0.5 % of the crowns' line away from the foot stood at 207,
  // 204, 219 against the picture's 149, 153, 165 (white dots along the whole line before the bolt reaches the
  // water), and it was this term's (67, 81, 105 with no flash). The lead's ruling of 2:24 PM MT: 20.
  near: 20.0,
  // Where that light comes from (the lead's rulings of Dec 6, 2:24 and 2:33 PM MT): the bolt's foot on the water
  // (`uBoltFoot`, the pipeline's seam), not the heart in the cloud, which stands about as far from every crown and
  // so lit the whole line alike. The flash's share is whole within the first count of the glare's reaches of the
  // foot and down to `far` of itself by the second; with a flash and no strike, `far` alone. In the picture the
  // crowns far from the foot are nearly unlit.
  // Fault 298 (the lead's ruling of Dec 8, 2026, 10:59 PM MT): from [2.0, 8.0] and 0.4 to the column's own width and
  // nothing. MEASURED on Desktop Now, thunderstorm, frame 1321 (tree 34cfeff6): the whitened crowns stood as a level
  // row of white dots from x 992 to 1,682 of 2,816, a quarter of the frame, where MOTION has "a long broken column
  // under the bolt"; with these they stand at the foot alone. The frame's mean falls by 0.21 of 255 on Desktop and
  // 0.23 on iPhone: 6 in 100 of the stroke's rise, which this does not bring under the kit's 10 in 100 (law M10).
  // A flash with no strike on the water whitens no crown.
  nearFoot: { reach: [0.8, 1.6] as [number, number], far: 0 },
  // Under reduced motion (kit/spec/MOTION.md, 2.2: "Reduced motion. Swell at half height; rings stay; crowns become
  // low dimples; no spray."). Until Dec 12, 2026 a device that asks for reduced motion drew the same crowns as any
  // other. A first form: the thrown beads and the fine spray are not drawn; the blobs of broken water stay at the
  // hit, thrown up at `rise` of their speed and `tall` of their height, so a low mound stands where the crown
  // stood. STATED numbers, by eye on the close view; not fitted to a picture (no approved picture is under
  // reduced motion).
  // `leastPx`: a mound's least half width and half height, in the least radii of a bead (burst.leastPx): at a
  // screen's size a mound of its own size is under a pixel and the hit showed no mark of its own (SEEN Dec 12,
  // 2026, 12:16 AM MT on a live Desktop page, 1408 x 792).
  reduced: { rise: 0.25, tall: 0.4, leastPx: [1.5, 1] as [number, number] },
  // The smallest drop that raises a crown, in mm. FITTED to Desktop 01 with the rain off as the base
  // (tests/rain-measure.mjs --crowns --base): the picture holds eight bursts over 0.3 of white in the two windows
  // of sea under the cloud; at 1.6 mm and over (one drop in twenty-eight) ours held three, at 1.4 mm and over (one
  // drop in fifteen) four.
  fromMm: 1.2,
};

export const WATER = {
  // METHOD 3: 64 waves from a wind-sea spectrum, summed each frame into one tiling slope texture and laid on the sea
  // at two scales. Two sets of 32 share the texture (red and green hold the first set's slope, blue and alpha the
  // second's), so every wave keeps its own physical speed at its own scale.
  trains: 64, tilePx: 256,
  // The side of each set's tile, m, and the lengths its waves run between. MOTION 2.2, row 4 to 12 mph: longest wave
  // 0.40 m. The second set is the fine wind ripple, down to the capillary waves (METHOD 3: 1.7 cm and under).
  tileM: [3.2, 0.6], longestM: [0.4, 0.075], shortestM: [0.06, 0.011],
  // D210, the swell. The long set's longest wave by layout, m. FITTED to approved iPhone 01 Now (tests/water-measure.mjs,
  // "largest swell on screen px", the windows nearLeft and nearRight, frame 600, on main 31d705b): the picture's
  // near water is broad soft swells 46.5 and 34.5 CSS px up the screen, which at that window's distance (2 m from an
  // eye 0.227 m up) are waves near 0.9 m long head on, longer aslant; with MOTION 2.2's 0.40 m, a starting number,
  // ours stood 15.0 and 15.3 and read as fine white level scratches. At 0.9 m ours stood 25.2 and 18.4, at 1.4 m
  // 32.9 and 19.5 (0.71 and 0.57 of the picture's: under the bar of 15%, not met). Desktop and iPad keep 0.40 m.
  // The law of MOTION 2.2 holds for each layout's own list (tests/no-sine.test.ts).
  // Fault 72, iPad: with 0.40 m, a plain mirror and the slope at the set's shortest waves the sea stood as evenly
  // spaced level lines the width of the frame, where approved iPad 01 Now is a dense broken ripple with short
  // crests. Four numbers moved together, iPad's alone: `swellM` 0.4 to 0.9, `chop` [2.2, 1.2] to [2.8, 1.8],
  // `crestAcross` 0 to 0.6, the long set's `slopeFall` -1.6 to -1.2. MEASURED (tools/sea_bands.py, frame 240, left,
  // the picture / before / now): 6 to 12% under the horizon, depth 5.29 / 1.12 / 2.65 at a spacing of 42 / 17 / 33
  // rows, stripes running 30 / 28 / 20 px; 12 to 20%, 6.41 / 3.69 / 8.43 at 44 / 27 / 19 rows, 34 / 34 / 26 px.
  // Trials: -0.8 with [3.2, 1.0] gave 3.84 and 8.89, broad glossy slanted swells; 0.6 m with crestAcross 0.8,
  // 4.44 and 10.19, broader still by eye. Not met: the middle band is half the picture's depth, the low band over.
  // iPhone is as it was: trials with 0.9 m, crestAcross 0.5 to 0.8 and the fall at -0.5 and -1.0 gave thin level
  // or thin slanted lines, no nearer the picture's broad crisp wavelets than the swell it has.
  // Dec 6, 1:15 AM MT, the lead on iPhone's sea: "a purplish sea combed in fine wavelets on one slant where the
  // picture has a deep BLUE sea in broad dark swells with soft shoulders"; the broad swell first. iPhone's longest
  // wave 1.4 to 2.4 m with its sets' gains (`chop`) from [2.7, 0.9] to [4.6, 0.45]: the weight to the long set.
  // MEASURED with `tools/sea_bands.py`, frame 240, picture / before / now: a crest's run, px, foot left 30 / 30 /
  // 26, foot right 34 / 38 / 40, low left 30 / 8 / 34, low right 32 / 10 / 30; the depth sd of L 6.61 / 5.61 /
  // 4.92, 3.75 / 3.92 / 3.81, 10.04 / 4.76 / 6.11, 6.05 / 2.43 / 2.52; a crest's edge, L per px, 3.36 / 4.78 /
  // 4.35, 2.00 / 2.99 / 2.49, 9.20 / 5.55 / 4.24, 4.81 / 2.85 / 1.96. NOT MET: the low boxes' crispness and
  // depth, and the blue (red less blue low left -34.9 / -22.7 / -22.2: the swell does not move it). Trials not
  // kept: gains [3.2, 0.45] (the depth fell: foot left 3.81, low right 1.77); with `skyLift` 0.16 the sea went
  // flat (foot left 1.19) and no bluer (-21.9).
  swellM: { desktop: 0.4, ipad: 0.9, iphone: 2.4 },
  spreadDeg: [20, 35], // MOTION 2.2: the trains stand this far either side of the wind
  // D151, the waves' shape. With every train 20 to 35 degrees off the wind there are two bundles of near-parallel
  // crests and nothing between them: seen across the wind, as Desktop 01 Now is, that stood as even slanted bands
  // of one size (the lead's eye: corduroy) where the picture has broken wavelets of mixed length. MOTION 2.2 reads
  // either way ("spread 20 to 35 degrees either side of the wind"); the reading taken is the one that is nearer the
  // picture: of each set's pairs of trains, every one in this many stands anywhere from the wind itself out to the
  // spread's edge, on its own side; the others stay in the band, so at least five stand 20 to 35 degrees off on
  // each side as before (tests/no-sine.test.ts). 0 puts every train in the band.
  spreadInsideOf: 2,
  mostShare: 0.2, // no train carries more of the slope's energy than this (MOTION 2.2, METHOD 3: no-sine)
  // The root mean square slope of each set. FITTED to approved Desktop 01 Now (tests/water-measure.mjs, the contrast
  // and the length of the bands in the windows left, right, far and low): MOTION 2.2 calls its heights starting
  // numbers; METHOD 3 gives about 0.02 near calm.
  // D106: the slope lies with the fine set. With 0.024 and 0.012 the lower third of Desktop was broad pale bands
  // (window left: 8 px tall, 80 long) where the picture has a fine crisp ripple (4 and 28); the sum of the squares,
  // which the far read gets, is kept (7.2e-4 before, 7.4e-4 now).
  slopeRms: [0.008, 0.026],
  // The drawn slope's gain by layout: the long set's, then the fine set's. FITTED per layout, since the pictures
  // disagree and the picture wins (D106): approved Desktop 01 Now is a calm sheet with a fine crisp ripple, iPhone 01
  // and iPad 01 are choppy (tests/water-measure.mjs, the windows left and right on Desktop, nearLeft and nearRight
  // with --layout iphone and --layout ipad: band contrast, height and length). The gain is on what is drawn alone:
  // the far read keeps the wind's own slope, so the far water near the horizon does not change with it.
  // D116: fitted again with the slope softened along the view alone (`footTaps`), on the join 011a70a. Desktop's
  // window left stands at 28 px long against the picture's 28 and right at 20 against 22, both 4 px tall as the
  // picture's; iPhone's near left 24 against 22 and near right 20 against 24, contrast 1.02 and 0.89 of the picture's.
  // D132: Desktop's fine set raised from 1.55 to 1.9 with the sky read over a span of height (`skySpan`, below), which
  // takes contrast out of what the water gives back. FITTED to approved Desktop 01 Now: window left 30 px long against
  // the picture's 28 with contrast 1.00 of the picture's, window right 22 against 22 with contrast 0.86 (0.58 before).
  // iPhone's and iPad's numbers moved with the span and are not fitted again: tests/water-measure.mjs says them.
  // D151: the weight moved from the fine set to the long set on all three, with the trains standing all across the
  // fan (`spreadInsideOf`). The fine set drawn strong gave thin even lines, 1 device px tall, and the hard pale flecks
  // the ruler counts as bright streaks; the long set, now of mixed bearing, gives broader short-crested shapes with
  // dark troughs. FITTED to approved Desktop 01 Now, iPad 01 Now and iPhone 01 Now (tests/water-measure.mjs, bright
  // streaks per 1000 px2, picture then ours): Desktop left 1.61 and 1.65 (5.58 before), iPad near left 1.13 and 0.09
  // (3.77 before), iPhone near right 7.50 and 19.58 (20.83 before, not met). Desktop's left bands are 42 px long
  // against 28 (30 before): the price of the streaks, taken because the streaks were the larger fault to the eye.
  // D162: fitted again on the sky's soft read (`skySpan`, below), which takes the hard grain out of what the water
  // gives back, on main 6ac56c1. Desktop's fine set up from 0.85 to 1.25 and iPad's sets from 2.2 and 0.8 to 2.1 and
  // 0.9; iPhone's stand. FITTED to the same three pictures (bright streaks per 1000 px2, picture then ours): Desktop
  // left 1.61 and 2.23, iPad near left 1.13 and 1.41, iPhone near right 7.50 and 6.39, near left 9.40 and 6.67.
  // Band contrast against the picture's: Desktop left 1.02, right 0.74 (under); iPad near left 0.80, near right 1.30;
  // iPhone 1.11 and 1.04. With Desktop's fine set at 1.4 and three reads of the long set the right stood at 0.85
  // and the left's streaks at 2.99: the two pull against each other, and the streaks' bar was kept.
  // D175: the wavelets. The lead's eye on D162's stills: a smooth pale sheet of long soft bands, where the pictures'
  // sea is deep navy with small crisp wavelets and dark troughs. The long set's waves (6 to 40 cm) stand 30 to 90
  // device px tall in Desktop's near water, the picture's wavelets 10 to 15: that size is the fine set's (1 to 7.5 cm),
  // so the weight goes back to the fine set on Desktop and half way on iPad and iPhone, with the sky's share falling
  // faster with the face's cosine (`steepFall`, below) so the faces turned to the eye are the water's own navy and
  // only the faces turned away catch the sky. FITTED to the three pictures on main cbb14d3 (tests/water-measure.mjs,
  // frame 600; picture then ours): Desktop left bright streaks per 1000 px2 1.61 and 2.32, median length 3.0 and 2.5
  // CSS px, height 1.0 and 1.0 (0.5 by 0.5 before), mean brightness 1.03 of the picture's (1.28 before), contrast
  // 1.05; iPad near left 1.13 and 1.88, length 5.0 and 5.0, height 1.0 and 1.0, contrast 0.92; iPhone near right 7.50
  // and 10.69, length 1.67 and 1.0, height 0.67 and 0.33, contrast 0.96. Not met: Desktop right and low contrast
  // (0.63, 0.59), iPad near right (1.31), iPhone near right's streak size.
  // D187: Desktop's fine set up from 1.9 to 2.5 with its slope moved to its shorter waves (`slopeFall`, below), which
  // the softening along the view takes more of. FITTED to approved Desktop 01 Now on main fd0befc (picture then
  // ours): window left contrast 0.90 of the picture's (0.71 at 1.9), bright streaks per 1000 px2 1.61 and 2.32 (2.46
  // at 2.6, over the bar). The median streak stands at 1.5 by 0.5 CSS px against 3.0 by 1.0: not met.
  // D210: Desktop's fine set down from 2.5 to 2.3 for the streaks' count (picture then ours, window left: 1.61 and
  // 1.52 per 1000 px2, 2.14 at 2.5; median 3.0 by 1.0 and 3.5 by 0.5 CSS px; contrast 0.90 of the picture's).
  // iPhone's sets from 4.8 and 2.3 to 5.6 and 1.8 with its swell (`swellM`, above; `slopeFall`, below). FITTED to
  // approved iPhone 01 Now (near left then near right, ours over the picture's): streaks per 1000 px2 1.20 and 1.07,
  // brightest 1% of the window 0.94 and 0.99, 90th percentile streak length 1.04 (near right). Not met: the median
  // streak (1.0 by 0.33 against 3.33 by 0.67 and 1.67 by 0.67). iPad's stand: with its fine set at 0.8 and its long
  // set's fall at -1.6, -1.3 and -1.0 the count stood 2.50, 2.17 and 1.58 of the picture's with the median streak
  // smaller and the long bands back, so nothing was taken.
  // D227 (piece 14): iPhone's sets from 5.6 and 1.8 to 2.7 and 0.9 with the short crests (`crestAcross`, below),
  // which add to the slope that shows. FITTED to approved iPhone 01 Now (near left then near right, ours over the
  // picture's): largest swell on screen 0.81 and unsteady (the right's measure jumps between 19 and 65 px), streaks
  // per 1000 px2 1.14 and 0.85, median streak 2.33 by 0.67 against 3.33 by 0.67 and 1.33 by 0.33 against 1.67 by
  // 0.67, brightest 1% 0.91 and 1.21.
  chop: { desktop: [1.6, 2.3], ipad: [2.8, 1.8], iphone: [4.6, 0.45] },
  // D227, the short crests. Seen from an eye as low as ours only a face's turn along the view moves what it mirrors
  // (the sky changes with height), so every wave that shows is a level band the width of the frame, whatever the
  // wind: the lead's eye on iPhone, "long level pink streaks on a flat dark sheet, where the picture is a heaving
  // swell with short crests and dark hollows". The picture's sea is drawn as from higher up, where a face turned
  // across the view shows too. `crestAcross`: the share of a face's turn across the view that is read as a turn
  // away from the eye, by layout; so the waves that run across the view show, slanted on the screen, and cut the
  // level bands into short crests. Not a law of light: FITTED to approved iPhone 01 Now (tests/water-measure.mjs,
  // nearLeft and nearRight). 0 is the plain mirror.
  // The side of the turn is the waves' own (`crestSide` in ../pipeline.ts: one sign, made once from the heading the
  // wave list runs toward, the same over the whole screen and under every kind). Until Dec 7 it was the sun's side.
  // Fault 166 (the lead, Dec 6, 10:58 PM MT; the sky's find): a straight upright step under the dial on iPad and
  // iPhone, about 50 levels, where the sun's side changed at the column under the sun's bearing; mended then by a
  // turn through nothing over 2 degrees. THE FAN (the lead, Dec 7; rays from the dial toward the eye on iPhone and
  // iPad): on the side where the turn ran against the waves' own run the two turns cancelled and the crests smeared
  // into rays; under rainbow the sun stands left and all was well, under the noon kinds it stands behind the camera
  // and the right half was a fan. MEASURED (iPhone Now, frame 240): fog with the turn forced left, the fan gone;
  // rainbow with it forced right, the fan there. A side taken from the sun is right under one sun only.
  crestAcross: { desktop: 0, ipad: 0.6, iphone: 1.0 },
  // How a wave's slope goes with its length inside a set (as length to this power): the long set's, the fine
  // set's, by layout. FITTED: the long set's slope lies with its shorter waves (-0.8), or the sea reads as level
  // bands many plates long (at -0.3 the bands of iPhone 01's near water stood 44 and 36 px long against the
  // picture's 22 and 24, Desktop's 80 against 28).
  // D187: the long straight bands. The lead's eye on Desktop left at full size: long, level bands of 200 to 500 px
  // where the picture has short curved crests of 30 to 80. MEASURED (tests/water-measure.mjs, the long end: the
  // share of streak pixels in streaks over 100 px of the picture, and the 90th percentile streak length): with
  // Desktop's long set off the share stood at 0.61 (0.52 with it), with the read's span as it was; with the fine
  // set's slope moved to its shorter waves (0 to -1.0) it fell to 0.00, the picture's. So the bands were the fine
  // set's own longest waves (5 to 7.5 cm), which alone outlast the softening along the view; neither the long
  // swell nor the read's span. On iPad and iPhone, whose chop lies in the long set, the same move in the long set
  // (-0.8 to -1.6) took iPad's near left from 0.40 to 0.00 (picture 0.00) and iPhone's near right from 0.57 to
  // 0.40 (picture 0.39); Desktop's long set stays at -0.8 (at -1.6 its 90th percentile fell to 0.65 of the
  // picture's). FITTED to approved Desktop 01 Now, iPad 01 Now and iPhone 01 Now on main fd0befc.
  // D210: iPhone's long set from -1.6 to -0.3 with its longest wave at 1.4 m (`swellM`): the slope goes to the long
  // swell, which is what the picture's near water is made of. FITTED to approved iPhone 01 Now.
  // D227: iPhone's long set from -0.3 to 0.0 (every wave of the set as steep as the next) with `crestAcross`: at
  // -0.3 the near left's swell stood 0.74 of the picture's and the near right's 0.56, at 0.0 0.81 and at the ruler's
  // end, at 0.4 both at the ruler's end and too broad by eye. FITTED to approved iPhone 01 Now.
  slopeFall: { desktop: [-0.8, -1.0], ipad: [-1.2, -1.0], iphone: [0.0, -1.0] },
  // The slope texture is stored as slope times this plus a half, so a target of bytes holds it too.
  tileGain: 4,
  // A wave leaves the drawn slope as a pixel's footprint on the water nears its length: the texture is read at the
  // level whose texel is the footprint times this, and what is lost goes to the far read's mean tilt. FITTED to
  // approved Desktop 01 Now (window far: the picture's bands are 6 px tall with soft edges; a wave two to four px
  // long was drawn as hard lines 2 px tall).
  footSoft: 6,
  // D132, the busy near water. The water's small faces send the mirrored ray to many heights, so what it gives back
  // is the sky's mean over a span of height, not one row of it. Read at one height, a thin hard-edged band of the
  // sky (the sky's builder MEASURED one 0.3 degree tall at 4.8 to 5.3 degrees up) stood in the water as hard
  // two-toned patches with combed edges, and as a dark block with an upright side in the far water. The sky is read
  // at the ray's height and at this much over and under it (in the ray's own height, about 3.4 degrees) and the
  // three are averaged. FITTED to approved Desktop 01 Now (window left, the ruler's bright streaks: the picture has
  // 1.6 in 1,000 px squared; ours had 11.4 at one height, 4.9 with a span of 0.03 and the old chop).
  // The sky's builder has a truer mean on the way (`skySpan` in the light's ENV); when it is on main this gives way.
  // D138, the cost: two reads, the one over and the one under, and none at the ray itself. A read of the sky is the
  // dear part of the sea's pixel (MEASURED on iPhone 1179x2556, one build each: 5.96 s a frame with three reads,
  // 5.79 s with two). Desktop's window left stands at 5.6 streaks with two reads against 6.7 with three.
  // D162: the light's `skySpan` is on main (the fourteenth join) and the two reads give way to it: the mean of
  // the sky's soft panorama over this span of height, under a bell (the light's SPAN.taps reads of a texture, where
  // each of the two before worked the whole air out for the ray). The soft copy holds the air and the cloud deck,
  // not the sun's disc and not the bow (the sky's builder, STATED).
  // D175: by layout, on main cbb14d3 (the fifteenth join, which brings the light's `skySoft`, one read of the same
  // blurred copy; a span of 0 here is that read). FITTED to the three pictures by the bright streaks of the near
  // water (tests/water-measure.mjs; per 1000 px2, median length, median height, CSS px), same chop, the span alone
  // moved. Desktop left, picture 1.61, 3.0, 1.0: span 0 gives 4.60, 1.0, 0.5; 0.02 gives 3.44, 1.5, 0.5; 0.06 keeps
  // the streaks few and whole. iPhone near right, picture 7.50, 1.67, 0.67: span 0 gives 9.03, 0.67, 0.33; 0.02
  // gives 8.89, 1.33, 0.33. iPad near left, picture 1.13, 5.0, 1.0: span 0 gives 1.79, 7.0, 1.0; 0.02 gives 0.85,
  // 3.0, 0.5. So the one read brings flecks of one device pixel on Desktop and iPhone (the copy's own fall with
  // height, turned by every small face) and is the nearer on iPad. The wavelets themselves are not the sky read's:
  // they are carried by the fall of the sky's share with the face's cosine (`steepFall`).
  skySpan: { desktop: 0.06, ipad: 0, iphone: 0.06 },
  // FAULT 72, iPhone's sea (the lead, Dec 6, 12:07 AM MT: "Sharpness and colour are both off, not spacing alone";
  // the picture is crisp dark blue wavelets, ours soft pink bands). MEASURED with `tools/sea_bands.py`'s boxes of
  // sea alone on a tall picture, frame 240 (the depth sd of L, a crest's edge in L per px, the share of pink
  // pixels): the pink is the left sky given back low, and no setting of the waves takes it out; it goes when the
  // sky is read higher. `skyLift`: added to the sine of the height the sky given back is read at, this layout's
  // (0 keeps the old read to the bit). `footSoftBy`: this layout's share of the footprint's softening (`footSoft`);
  // 1 keeps it. The trials and their numbers stand in the report of Dec 6, 1:25 AM MT.
  // THE BOW'S FOOT (D88: the water shows no copy of a body, only the plates' tight images, the bow's foot and soft
  // light; fault 69). The bow is drawn into the mirror by the world's builder, and after the mirror's last draw
  // its depth-only mark (`BOW.mark`) stands at the bow's plane where the band has light. The water's read finds
  // it by ONE read of the mirror's depth, made only inside a box round the foot (`boxBands` band widths to each
  // side of the foot's x on the water) and only when the world's `bowFoot.strength` is over 0 (never on iPad or
  // iPhone: the band has no foot there). The read's place is the bow's when it lies on the bow's plane
  // (`planeM`: whole within the first, gone by the second, metres), inside the band (`wideBands`, band widths
  // from its middle) and low (`highBands`: whole up to the first, gone by the second, band widths over the
  // water): the foot alone, fading with height, never the arc. There a tight read of its own stands in place
  // of the column, by `share`, and is kept past the sculpture's depth (the bow stands behind it). `soft`: the
  // share of the long waves alone in that read's push (the plates' is `plateImageSoft`): the approved Desktop 01
  // Now shows the foot's image broken into level dashes by the ripple, about two band widths long.
  // Trials on Desktop, frame 600 (Dec 6, 1:37 AM MT), by eye beside that picture: soft 0.8 a smooth copy, 0.4 and
  // 0 broken into dashes as the picture's; heights [0.5, 2.5] shorter than the picture's image, [1, 4] as long.
  // MEASURED by a marked frame: the depth read finds the world's mark under the foot, on the bow's plane.
  // `frontM`: the image stands only on water before the bow's plane, on the eye's side, whole from this far before
  // it, m, and only for the bow this far over the water. Without it the close-up showed dashes of the arc's
  // part under the water on the sea behind the foot (the mirror holds the whole quad; the scene cuts it at the
  // water).
  // The bolt's image (the lead's rulings of Dec 6, 1:26 and 2:20 PM MT; D88: no copy, one more read of the mirror).
  // Where a strike stands in the water its image is read tight, in a box round the foot along the eye's ray, so the
  // channel stands in the sea as broken bright bars and not as the column's soft block. The pipeline sets
  // `uBoltFoot` from the world's strikeFoot; with no lit strike the read is skipped whole.
  // `boxReach`: the box's half width, in the glare's reaches (BOLT.foot.reach times the channel's length);
  // `wideReach`: the image is whole to the first and none by the second, in the same; `widen`: how many times
  // wider the box and the image's edge are at the eye than at the foot (1: the same all the way; the picture's
  // bars widen toward the frame's foot); `soft`: the share of the long waves alone
  // in the read's push; `pushGain`: the push, times the mirror's own (3 is A FIT BY EYE beside the approved
  // Thunderstorm: 1 gave a thin waving line, 6 sparse slivers); `key`: only the mirror's light from the first to
  // the second (its brightest channel) is read tight, so the rain and the cloud stay the column's; `share`: how
  // much of the read the image takes; `blockDim`: the share of the column's own light put out where the tight
  // image stands, whole to the image's edge and none by the box's (the column's read of the glare is a soft block
  // with straight sides, which the picture does not have).
  // MEASURED Dec 6 on thunderstorm's close-up, frames 1321 and 1328, by the world's four rows (1400, 1440, 1480,
  // 1520; px at or over half the row's peak over its median): the picture 177, 65, 80, 88; with these numbers 50,
  // 70, 58, 47 and 49, 83, 46, 38. With no dimming and key [0.5, 2] the rows were wider (52, 80, 80, 60) only by
  // the block's own light behind the bars; blockDim 0.8 with the push widened too left thin slivers (50, 61, 38,
  // 32). The bars are still narrower than the picture's toward the frame's foot.
  // Fault 298, the slab (the lead's ruling of Dec 9, 2026, 2:32 AM MT, on lab cell m3). MEASURED on Desktop Now,
  // thunderstorm, frame 1321: a pale level slab stood behind the foot, rows 1,095 to 1,125, x 1,030 to 1,680 (luma
  // 67.9 for 31.2 before the stroke). It was the column: the block held only between the eye and the foot, so the
  // water just behind the foot read the mirrored channel through the column's tall soft taps, and the blurred level
  // spread it 650 px wide (41.4 with the column cut everywhere; the world's foot glare is the lesser part). The
  // block now holds on both sides of the foot (the image itself stays before the foot), `blockDim` is whole (from
  // 0.6) and `boxReach` 12 (from 2.5): 48.9. With the block the column's soft block under the foot goes too. The
  // stroke's rise on Now falls from 12.48 to 11.13 in 100 on Desktop and from 12.72 to 8.75 on iPhone.
  boltFoot: { boxReach: 12, wideReach: [0.8, 1.6] as [number, number], widen: 1.8, soft: 0.0, key: [0.3, 1.5] as [number, number], share: 1, pushGain: 3.0, blockDim: 1.0 },
  bowFoot: { boxBands: 8, planeM: [0.01, 0.03] as [number, number], wideBands: [0.6, 0.9] as [number, number], highBands: [1, 3.5] as [number, number], soft: 0.2, frontM: 0.004, share: 1 },
  skyLift: { desktop: 0, ipad: 0, iphone: 0.08 }, footSoftBy: { desktop: 1, ipad: 1, iphone: 0.5 },
  // D187, the far half. The sky's own colour at the horizon is laid over the sea from the horizon down to
  // horizonRow[0] under it (in the ray's height), with the share horizonRow[1] at the horizon: the line where sea
  // and sky meet is soft on Desktop. On iPad and iPhone the pictures' sea is navy to a clear horizon, and at the
  // old share a pale lilac band stood along it (the sky's builder MEASURED iPad's right at 4 px under the horizon
  // at 53, 50, 81 against the picture's 10, 34, 60): the share is FITTED down for those two.
  // `horizonRowUp` (D210): the height the row is read at, in the ray's height (it was a bare 0.004). The row is
  // read from the sky's soft copy: from the sharp copy one row of the panorama stood as upright ticks, a texel wide.
  // D227 (piece 14): the pictures' sea pales to a lilac and rose band under the horizon where the low sky glows
  // (Desktop 01 Now's left and middle, iPad 01 Now's left) and stays navy to a clear edge where the low sky is cool
  // (both pictures' right). With the short reach the far sea gave back too little of the low sky: water over the
  // sky above it stood at 0.68, 0.72, 0.82 of the picture's on Desktop and 0.35, 0.53, 0.73 on iPad's far left
  // (MEASURED, tests/water-measure.mjs on main 63db178). The reach and share of Desktop and iPad are FITTED to
  // those two pictures. `horizonRowWarm`: the row's red over blue where its share begins and where it is whole;
  // `horizonRowCool`: the part of the share a cool row keeps. Both FITTED to the same two pictures.
  // FAULT 72 and 79 (first look on `rainbow`, Dec 5): "a beige haze slab under the horizon (close-up, Desktop)",
  // "a lighter flat strip on the sea with a hard top edge and no waves in it". The strip is this row's flat share
  // (MEASURED by the one switch: the close-up's sea 0 to 2% of the frame under the horizon at the left, Lab 58.3,
  // 13.0, 12.2 with the share 0.45 and 41.4, 7.8, 0.2 with none). Desktop's share goes from 0.45 to 0.2. MEASURED
  // on the unit's stills, frame 240, against approved Desktop 01 Now, L of the sea under the horizon at the left
  // (x 1 to 12% of the width): 0 to 2% of the frame's height 56.9 to 49.1 (the picture 45.7), 2 to 5% 52.4 to 47.1
  // (44.9); left of the middle (x 13 to 20%): 53.0 to 44.4 (40.5) and 46.8 to 40.7 (38.7). iPad's and iPhone's
  // shares stay: not tried.
  // THE HORIZON'S JOINT with the sky's builder (the lead, Dec 6, 1:15 and 3:08 AM MT). The low sky now darkens
  // into the horizon's row by the sky's own two settings (`DECK.seaEdgeShade` over `DECK.seaEdgeUp`, gated by the
  // kind with the break, `uBreakShape.z`), whole at height 0. So the row and the join are read at height 0
  // (`horizonRowUp` 0, it was 0.004) and take that fall themselves, `1 - DECK.seaEdgeShade * uBreakShape.z`: the
  // sky's soft copy does not carry it, and without it a light seam stood on the line (MEASURED on a trial tree,
  // frame 240, the three sizes). `horizonRowFall`: the share of that fall the row's own colour takes (1: whole).
  // iPad's share goes from 0.45 to 0.25: the far sea under the line stood at L 137 against the picture's 104 to
  // 110 (rows 951 to 960 of 1668, x 2 to 12% of the width), and with the join's fall it reads 111 to 112.
  horizonRow: { desktop: [0.05, 0.2], ipad: [0.07, 0.25], iphone: [0.01, 0.2] }, horizonRowUp: 0, horizonRowFall: 1,
  horizonRowWarm: [0.8, 1.2], horizonRowCool: 0.3,
  // FAULT 79, "the horizon is a ruler-hard line". `horizonSoft`: over this share of the frame's height under the
  // horizon the sea passes into the sky's lowest row (the soft copy, read at `horizonRowUp`), whole at the line
  // itself. 12 rows at 1584, agreed with the sky's builder (Dec 5, 9:25 PM MT: its own soft band above the line
  // is to be 12 rows; the approved's fall is spread over about 20 rows, no row over 1.7 L).
  // The lead, Dec 6, 12:39 AM MT: "the sea must be dark from its own first row" (the first 6 to 12 px of far sea
  // read as sky; the low sky's darkening before the row is the sky's builder's share). MEASURED on frame 240, the
  // row of the steepest fall of luma at the left (x 2 to 12% of the width), the picture / 0.0076 / 0.0038 / 0.0019
  // / 0.0008: Desktop 988 / 991 / 987 / 985 / 984 (the camera's row 984), iPad 938 / 949 / 945 / 943 / 942 (942);
  // that fall in L a row: Desktop 3.7 / 5.6 / 10.9 / 18.8 / 23.2, iPad 3.7 / 3.7 / 6.8 / 11.4 / 15.5; iPhone's
  // row 1492 / 1501 / 1501 / 1496 / 1495 and fall 2.6 / 3.0 / 5.5 / 9.0 / 13.9. A shorter join is a harder line:
  // 0.0038 was tried on one head and RULED a step away (the lead, Dec 6, 1:15 AM MT: its word was the sea's
  // colour, not the join's length; the line was two to three times harder than the picture's). 0.0076 stands.
  // THE JOINT (Dec 6, 3:08 AM MT), by layout, with `horizonCurve`: the join's way down is smoothstep of its depth
  // to that power, so its steepest part stands 0.3 of the way down at 0.75 in place of half (at 1 it is the old join).
  // MEASURED on the trial tree with the sky's shade at 0.35, frame 240, x 2 to 12% of the width, steepest row /
  // fall in L a row, the picture | tree 32 | these: Desktop 988 / 3.7 | 991 / 5.9 | 989 / 3.4; iPad 938 / 3.7 |
  // 949 / 3.3 | 938 / 3.5; iPhone 1492 / 2.6 | 1508 / 6.2 | 1514 / 3.2. iPhone's row is NOT in: its far sea is
  // darker than the picture's from 12 rows under the line (L 44 against 63), so the sea's own fall is the steepest
  // thing there; with the row's share raised to [0.03, 0.3] it read 1489 / 3.2 but the sea turned mauve: not kept.
  // NOT there on any size: the picture's darker band AT the line with a lighter sea under it (it waits on the
  // sky's level over the line). Desktop's margin is thin: the sky's own fall is 3.0 a row at 980.
  // THE CURVE BY LAYOUT (Dec 6, 4:11 AM MT, the lead's word on the 2x strips beside the picture): iPhone 0.4, iPad
  // 0.5, Desktop stays 0.75; the depth does not rise. Under 0.5 the join is steepest at the line itself, so the
  // row stands at the camera's row (iPhone 1494, iPad 942) and no longer low in the join. MEASURED on a trial
  // tree, frame 240, x 2 to 12% of the width, steepest row / fall in L a row, the sky's shade at 0 (alone) and at
  // 0.35. iPhone, the picture 1492 / 2.6: 0.75: 1514 / 4.6 and 1514 / 3.2; 0.5: 1514 / 3.6 and 1489 / 3.2; 0.4:
  // 1495 / 4.2 and 1494 / 3.8; 0.3: 1494 / 6.8 and 1494 / 6.3 (too hard). iPad, the picture 938 / 3.7: 0.75: 950
  // / 3.2 and 938 / 3.5; 0.6: 945 / 3.1 and 938 / 3.5; 0.5: 943 / 3.7 and 938 / 3.5; 0.4: 943 / 4.8 (too hard).
  // Desktop, the picture 988 / 3.7: 0.75: 990 / 4.5 and 989 / 3.4. The join's own steepest row and its share of
  // the fall are worked in `join.ts` and pinned in tests/water-close.test.ts.
  horizonSoft: { desktop: 0.0088, ipad: 0.011, iphone: 0.011 }, horizonCurve: { desktop: 0.75, ipad: 0.5, iphone: 0.4 },
  // D116: that softening is along the view alone. A pixel's footprint on the water is long along the view and one
  // pixel across it; read from one small copy of the texture, the slope was blurred as far across as along (at the
  // plates' row of Desktop about 21 px across), which took the fine ripple's short crests and left broad level
  // bands (Desktop's window left 42 px long against the picture's 28, iPhone's near left 30 against 22). Each
  // set's slope is the mean of its reads along the view over the footprint: the long set's count, then the fine
  // set's, by layout. Each read costs time on every pixel of the sea. Desktop's long set keeps its one read (its
  // gain is low and its waves are long beside the footprint: the lengths stood the same with one read as with
  // four); iPhone's and iPad's chop lies in the long set, which with one read stood as thin level streaks again
  // (iPhone's near right 2 px tall and 18 long against the picture's 4 and 24).
  // D151: iPad's reads fitted down from four and four to two and two, for its cost, with the look measured
  // (tests/water-measure.mjs --layout ipad, picture then ours): near left bands 4 px tall and 4, 30 long and 38;
  // near right 6 and 6, 44 and 44. iPhone keeps four and four: its near right is still too streaked.
  // D162: Desktop's chop now lies in the long set too (gain 2.7), so it takes two reads of each set where it took
  // one of the long and three of the fine: the same four reads a pixel.
  footTaps: { desktop: [2, 2], ipad: [2, 2], iphone: [4, 4] },
  // Row 340, the sea in a change of size (./reflow.ts). `hold`: the relay's place is the share of the way toward the
  // larger layout raised to this, so the smaller layout's sea is held longer (MEASURED on tree 36, iPhone to iPad, Rain:
  // at 1 the sea's fine contrast was under 0.75 of the tree's for 15 frames before the layout's word turns, at 2 for 7).
  // `dip`: the share of the relay's way over which one long wave sinks to nothing, and as much again for its heir to rise.
  // `fold`: the share of the move, before the turn for the layout that leaves with four reads and after it for the one
  // that arrives with four, over which its reads fold onto two reads' places. AUTHORED, fitted by count and by eye.
  reflow: { hold: 2, dip: 0.05, fold: 0.2 },
  // Fault 153: with four reads the fine set's inner two and outer two stand this many texels of the level read
  // apart across the view. The level's own grid showed as a lattice of dots in the mid sea of iPhone (fog at noon
  // most plainly): the waves that are left near a level's limit, softened along the view and not across it. With
  // two reads both sides are 0, so the shader keeps the old read there (`#if FOOTB > 2`): Desktop and iPad stay
  // as they were, to the bit, and compile the old text, so they pay nothing by construction. (A frame's time
  // cannot settle it: two alternated pairs at 2816x1584 stood 1.0 percent apart without the switch and 1.2
  // percent apart with it, on text that is the same. The switch costs 29 B of the program, MEASURED.)
  // MEASURED on iPhone, fog at noon, frame 240, the band of 4 to 12 px in the mid sea: its highest peak over its
  // median 15 before, 2 at 1.5; 4 at 1 and at 2, 15 again at 3.
  footAcross: 1.5,
  mirrorScale: { desktop: 0.5, ipad: 0.5, iphone: 1 / 3 }, // METHOD 16
  // kit/FAULTS.md 74, the stepped image under the plates. By two trials on Desktop 01 (Dec 5, 10:08 PM MT): the
  // mirror at full size looks the same as at half; with the push off the disc and its lines repeat clean. So the
  // steps are the fine waves' push shredding a thin bright line row by row. `plateImageSoft` is the share of the
  // long waves alone (the slope the column is moved by, `columnLevel`) in the push of a plate's tight image; the
  // rest is the whole slope. 0: the old read, to the bit. The sky's and the column's reads are not touched.
  // kit/FAULTS.md 107, the toothed fringe under a plate's image (the lead, Dec 6, 4:54 AM MT). By trial on Desktop
  // frame 240 at 3x: the fifth of the fine waves that 0.8 left in the push broke the image of the plate's far lit
  // rim, a line one texel of the mirror thick, into teeth; with the long waves alone (1) the rim's image is one
  // thin line. Tried beside it and not taken: the plate's mark softer (the old mark of four texels, from 0), which lets a body's edge
  // bleed; the image's rows spread up and down by a texel, which turns the line into beads.
  plateImageSoft: 1,
  // The plate's image, its lightness (the lead, Dec 6, 7:35 AM MT, after fault 107's head): in the pictures a
  // plate's image in the water is near black with a few upright glints; ours stood as a lit blue band.
  // `plateImageDim`: the share of its light the tight image keeps; the image still covers the water by its whole
  // share, so it goes toward black and not toward the sea. `plateImageGlint`: the glints are the picture and are
  // not traded away: where the brightest channel of the mirrored light passes the first number the image begins to
  // keep its whole light, and keeps all of it by the second. A dim of 1 is the old read, to the bit. The column,
  // the bow's foot and the sky are not touched; a plate is glass, so its own wall, which shows the water behind
  // it, darkens a little with the image (iPhone L 56 to 52).
  // By trial on frame 240 at 3x beside approved 01 Now (iPhone FRI, iPad TODAY): with the window at [0.45, 0.75]
  // and at [0.8, 1.4] the plate's lit rim came back as a beaded line the plate's whole width, which the pictures
  // do not have; from 2 the rim is dim and the hot corners stay. MEASURED in a strip under the plate's middle, the
  // image's mean L: iPhone picture 15.7, before 44.4; iPad picture 28.5 (its glints in it), before 45.4; the reads
  // with the dim stand in tests/water-plate-image.test.ts's header.
  plateImageDim: 0.15, plateImageGlint: [2.0, 4.0] as [number, number],
  // LAB (D1588 item 3, Dec 14, 2026; lab only): the same share by layout. On iPhone, with 0.15, the image under a plate had
  // no light of its own: at the flash's trough it stood 2 levels from the water without it (87,61,31 against 88,63,33 under
  // MON's plate in Dust), so what the eye took for the image there were its steps and dots, and with those cured the
  // plate read as floating. With 0.4 the plate's wall has a soft grey image at every frame. Desktop and iPad keep 0.15.
  // LAB (D1627, Dec 14, 2026; lab only, no head): a plate's image as a shade of the sea's own colour. The mirror's image under a
  // plate replaced the sky's light there by the plate's dimmed light: where the two were level the image was gone (F840 on main,
  // F885 with the share at 0.4), and its edge wore the mirror's texels. share: how much of the sea's colour the mark takes away
  // at its middle; mirror: the share of the mirror's own tight image still mixed in (0: none).
  // D1724, trial 6 (lab only): share 0.7, was 0.45. At 0.45 the plates' images on the rings in the lower sea on Rainbow stood as
  // pale smudges where main holds dark lenses (the lead's eye); at 0.7 they stay dark.
  plateShade: { share: 0.7, mirror: 0 },
  plateImageDimBy: { desktop: 0.15, ipad: 0.15, iphone: 0.4 } as Record<'desktop' | 'ipad' | 'iphone', number>,
  // The mirrored picture is read at a place moved by the slope. A slope turns the mirrored ray by twice itself, but
  // the picture moves by that angle only for a thing far behind the water point: for a thing that stands L behind a
  // point t from the eye it moves by L / (t + L) of it. The things in the mirror stand at two depths, the plates'
  // row and the sculpture (values handed in by the pipeline); past the sculpture only far things are mirrored.
  // `standBlend` is the share of the plates' depth over which the first case passes to the second, before the plates
  // and behind them. Behind it was 0.6 (slow, or the water behind a plate read the plate's image); the column read
  // now leaves out the rows of the plates' own images for water behind them (`columnBehind`), so it is short, and
  // the sculpture's image is no longer read tight just behind the plates' row.
  standBlend: [0.04, 0.12],
  // The column (METHOD 3, the test `column`; lead's ruling of Dec 5, 2026, 4:18 AM MT: no body but a plate has a
  // copy in the water). The same share says how high over the water the mirrored thing stands: a plate's rim lies
  // at the water and keeps its tight image; a thing that stands over the water is read `columnTaps` times along the
  // up-and-down line with fixed offsets, spread over the share times `columnTallRad`, and across by `columnWide` of
  // that, each read from a blurred level of the mirror (`columnSoft`), and dimmed to `columnDim`. What keeps its
  // tight image is the plate's own glass, by the plate's own top (see `plateTopShare` below; before fault 107's
  // way one a fixed height, `columnFromM`, 9.5 to 11.5 mm, stood for every plate's top on every size).
  // FITTED to approved Desktop 01 Now, iPad 01 and iPhone 01, which show no copy of any body.
  // `columnLevel` is the level of the slope texture the column is moved by: the long waves alone, so the fine
  // ripple does not comb it row by row.
  // `columnShareLeast` (D200): the least share the column is spread by. Close before a plate the share falls to
  // nothing, and a column spread by nothing is a sharp copy: the feet of the suns stood as small hard ticks under
  // their plates. With a least spread the light of a body on a plate is a short soft streak under the plate's
  // image, as under FRI in approved Desktop 01 Now. FITTED to that picture (tests/water-measure.mjs, mirror FRI).
  // THE CROWNS' IMAGES WITH THE CAMERA CLOSE (the lead's look of Dec 7, 2026, 5:37 AM MT, on rainbow's close-up
  // beside the picture: "long bright images under them"). A crown stands in the mirror and was read as every
  // standing thing is, a soft dim column, so it had no image. With the camera close, in a rain, inside the rain's
  // square, the sea reads the mirror `taps` times more above the place, the read moved up by the wave's own slope
  // times `reach` (a share of it for each read, so the flecks stand from the crown's foot toward the eye), and adds
  // `keep` of what is brighter there than `from` (display light, soft between the two). No dab is drawn and
  // nothing but the mirror is read (D88: no second mechanism). On Now the reads are not made: a body's light
  // would be copied into the water (MEASURED on the trial without the hold: 134,496 pixels of Desktop Now moved
  // at the frame's foot; with it, none).
  streak: { taps: 4, reach: 0.9, from: [0.7, 0.95] as [number, number], keep: 0.8 },
  columnTaps: 4, columnTallRad: 0.35, columnWide: 0.03, columnLevel: 3, columnShareLeast: 0.08,
  // D200: the tight image is a plate's own glass alone; all else is read as the column.
  // FAULT 107, WAY ONE (the lead, Dec 6, 5:32 and 6:19 AM MT: "the plate's mark worked from the plate's own disc
  // and height in place of the mirror's depth, no new read"; on all three sizes, one mechanism). Before, the mark
  // was read from four texels of the mirror's depth (`uMirrorDepth`): the edge of a plate's image moved in the
  // mirror's texels (3 frame pixels on iPhone) and stood as stairs, and the fixed height let through only a thin
  // sliver of the wall's image on iPhone, whose plate's top is about 5.6 mm over the water. Now the ray through
  // the read's place is met with each plate's own disc (`plateEdge`: the disc's edge soft over this share of its
  // radius) and the height at which the mirrored ray enters it is held against that plate's own top: the image
  // is whole to `plateTopShare[0]` of the top's height and none from `plateTopShare[1]` of it. The top is the
  // family's own (src/world/water/plateTop.ts reads its `plateAt`: the plate's lift with the loop is in it; a
  // test holds the two equal on the three sizes). A plate that has not arrived has a top of 0 and no image.
  // MEASURED on trials over 043efd7f at frame 240: with the old fixed height the analytic mark let bits of bodies
  // into the image; with 0.85 to 1.05 of the plate's own top none on the three sizes, the stairs gone on iPhone
  // and iPad, and the image as tall as the plate's wall, as the picture's is. Four reads of the depth fewer.
  plateTopShare: [0.85, 1.05] as [number, number],
  // LAB (D1473, Dec 13, 2026; lab only, no head): the same pair by layout. iPhone's mirror is a third of the frame
  // (see mirrorScale), so one of its texels is 3 px there: the mark ended past the plate's outline in the mirror,
  // and the band under a plate ended in that outline's own texels (soft lumps 9 to 12 px wide; FAMILY's find under
  // MON's plate in Dust at the flash's peak). On iPhone the mark ends inside the outline, so the image fades out
  // before the mirror's own edge is reached. Desktop and iPad keep plateTopShare's pair to the digit.
  // Cell 3, step 2: with 0.6 and 0.92 the image's lower edge still stood in dark teeth with pale dots (the mirror's
  // colour there, a third of the frame: with the image painted one flat grey the edge was smooth). 0.4 and 0.7 end
  // the mark above them; the image is thinner by it. D1588 (the lead, Dec 14): too little is left at the flash's trough
  // (the plate read as floating): that was the image's want of light, not the pair (see plateImageDimBy). With the
  // image at 0.4 of its light the pair 0.4 and 0.7 leaves a soft grey band at every frame and no teeth.
  // D1724, trial 6 (lab only): with the image a shade (plateShade) the pair is ONE on all three sizes, 0.5 and 1.05. Desktop's and
  // iPad's 0.85 and 1.05 gave a dark slab as tall as the plate's wall with a stepped lower edge; iPhone's 0.4 and 0.7 on them left
  // the shade too thin (the plate near floating).
  plateTopBy: { whole: { desktop: 0.5, ipad: 0.5, iphone: 0.5 }, none: { desktop: 1.05, ipad: 1.05, iphone: 1.05 } },
  // LAB (D1473 cell 3): the share of a plate's radius from which the side edge of its tight image's mark fades out, to the radius
  // and plateEdge past it (shaders, uPlateTop.z). 1 is the old edge, begun at the radius: there the image's two ends were
  // cut hard and stood as steps on the water (D1512). Cell 2's blend of the depth cut is dropped: it gave nothing to the eye.
  // D1588 item 4: from 0.7 a short dark dash stood at the plate's end at the flash's peak (the wall's shaded end in the image);
  // from 0.5 it is all but gone.
  // D1724, trial 6 (lab only): from 0.5 on all three sizes (Desktop and iPad were 1: the slab's ends stood cut).
  plateEdgeFrom: { desktop: 0.5, ipad: 0.5, iphone: 0.5 } as Record<'desktop' | 'ipad' | 'iphone', number>,
  plateEdge: 0.05,
  // THE TICK BY A PLATE (iPad at night, by the plate of SAT; the lead's order of Dec 7, 2026: "one read of the
  // mirror's depth inside a plate's width"). The plate's mark is worked from its disc and height and reaches a
  // little past the plate's own outline (the disc's soft edge, the rounded shoulder under its top). There the
  // mirror holds what stands BEHIND the plate, and a piece of the hour ring stood in the water as a light tick
  // beside the plate's image. `plateBehind`: where the mirror's depth says a thing is drawn (on the eye's side of
  // the bow's plane by `beforeBowM`: the cleared depth and the bow's own depth-only mark lie at or past that plane,
  // and with the mark counted every plate's edge in `rainbow` moved, MEASURED 243 to 2,504 pixels a still) farther than the plate's far side by more than `pastRadii` of the plate's radius (none to whole),
  // the place is not the plate's image and is read as the column. Where nothing is drawn behind, the mark is as it
  // was: its edge is still worked, not read from texels (fault 107). MEASURED on iPad, `clear_night`, frame 240:
  // 363 pixels moved by more than 4 of 255, all beside the two plates under the ring's foot.
  // THE PALE ROW (the lead's fault of Dec 7, 2026, 11:08 AM MT, iPhone `rainbow`, under the first plate): the depth
  // is read at its nearest texel and the mirror's colour smooth, so a thing's colour reaches half a texel of the
  // mirror past its depth on each side, and the top row of a bright thing behind a plate stayed in the image. The
  // depth is read twice, `half` of a texel above and below the place, and the thing is taken where either
  // sees it. One read moved a whole texel only traded the row at the thing's top for one at its foot (MEASURED).
  plateBehind: { beforeBowM: 0.03, pastRadii: [0.1, 0.3] as [number, number], half: 0.5 },
  // `columnUnderPlate` (D200): the least share of its light the column keeps under a plate's width. The fall of
  // the sky's share toward the frame's foot (`steepFall`) also dims the column, to under a hundredth at the
  // plates' row on Desktop, so nothing of the sun on FRI's plate was left in the water once its sharp copy was
  // gone. Approved Desktop 01 Now has a soft warm light there: 6 to 16 px under FRI's plate its red stands 0.045
  // over the water beside it. FITTED to that.
  // `columnUnderWide`: across the view the light is whole within the first share of the plate's radius from its
  // middle and gone at the second (with the plate's own width it stood as a box with hard upright edges).
  // `columnUnderReach`: toward the eye it is whole to the first share of the way from the plate and gone at the
  // second (without it the light ran as a wedge to the frame's foot).
  columnUnderPlate: 0.26, columnUnderWide: [0.1, 1.0], columnUnderReach: [0.12, 0.35],
  // D95: the sculpture's column must be seen (MOTION 2.2: "the mirror image of the sculpture and of the sky's
  // lights, drawn out into long columns that waver"; LOOK 2 names "water that shows nothing of the sculpture" a
  // failure). `columnDim` was 0.25 with 24 sharp reads; with the blurred reads no body can be read as a shape, so
  // one number serves the sculpture and the small bodies. FITTED by eye to approved Desktop 01 Now.
  // D116: per layout, FITTED to the pictures (tests/water-measure.mjs, the line column: the water under the cloud at
  // the plates' row over the same row far left; Desktop 01 has 1.14, iPad 01 1.36, iPhone 01 1.18). One number
  // cannot meet Desktop and iPad: with 0.7 on all three Desktop stood at 0.72 and iPad at 3.41. With these Desktop
  // stands at 1.07 and iPhone at 1.34; iPad at 2.04, where the light under the cloud is not the column (the
  // sculpture's own image read tight, which waits on the mirror's depth).
  columnDim: { desktop: 1.0, ipad: 0.35, iphone: 0.45 },
  // Water behind a thing cannot mirror it. A thing at the plates' row has its image in the rows below the row where
  // the plates meet the water, so water behind the plates does not read those rows: the read fades out over
  // `columnRowSoft` of the frame's height below that row, for water from the plates' depth to `columnBehind` of it
  // farther. (Without it the suns on the plates stood as bright upright streaks behind the plates' row on iPhone.)
  columnRowSoft: 0.01, columnBehind: 0.1,
  // `columnGuard`: how many texels of the copy it reads a column's read stands clear of the plates' row. A read of a small
  // copy takes in the rows up to a texel and a half below its own place; with 0 the small suns' light at the plates' row
  // bled into the water behind them wherever the copy's grid did not stand on the row, and in a change of size the grid
  // moves frame by frame: a pale gold band flashed on and off behind the hours (iPhone to iPad, Dec 11, 2026).
  columnGuard: 1.5,
  // A plate's tight image is no wider than the plate (LOOK): beside a plate's width, seen along the view, the mirror
  // is read as a column, the change soft over this share of the plate's radius. (Without it the sculpture's own
  // image, which on iPad falls on the plates' row, was read tight between and beside the plates: a bright wobbling
  // shape right of SUN's plate.)
  tightEdge: 0.15,
  // The near sea's calm and the column's own width (the lead's rulings of Dec 6, 12:29 and 1:09 PM MT, 2a and 2b).
  // `nearCalm`: from the eye to behind the plates (whole to `behind[0]` of the plates' depth, none by `behind[1]`)
  // the share of the sky the water gives back swings with the wave's slope by 1 - `share` of the whole swing; 0
  // with the camera close and under a steep camera. With the whole swing each wave's far face stood as a long
  // light streak across the lower third. MEASURED on Desktop Now, frame 240 (the streak relief: the sd of the level
  // less its mean over 21 rows, x 561..600, y 1335..1435): the picture 1.80, before 3.96, with share 0.7 1.37, 0.6
  // 1.61, 0.55 1.70.
  // `columnOwn`: before the plates the soft column stands under its plate's own width, taken along the eye's ray
  // (whole within `wide[0]` of the plate's radius from its middle, down to `strip` of itself by `wide[1]`), so the
  // warm stands under its own body and does not wash into the strip between two plates. 0 with the camera close.
  nearCalm: { share: 0.55, behind: [1.1, 1.7] as [number, number] },
  // `columnOwn.tall` (the lead's fault and order of Dec 11, 2026, 4:54 PM MT, Fog, Desktop: "under each of the seven
  // stands a pale upright pillar runs to the frame's foot. The picture has no such columns. Mend: each stand's image
  // no longer than about the stand's own height, broken by the sea's ripple"). The column under a plate's own width
  // was put out only by the fall toward the frame's foot; with the fall widened on Desktop (./sunny.ts, FOOT_SEA) it
  // ran to the foot. Now it is held by the mirrored ray: from the water's place the ray rises toward the plate, and
  // the column's own share is whole while the ray passes the plate's middle no higher than `tall[0]` of the plate's
  // radius over the water, and down to the strip's share by `tall[1]`. The ray's rise takes `ripple` times the
  // waves' slope along the eye's line, so the image's end is cut by the ripple and is no ruled edge.
  // NAMED FROM approved Desktop 01 Now (MEASURED, pillar.py, app size 1408 x 792, the plates' base at row 668): the
  // light under the plates' middles stands over the water beside them to row 704 (5 of 255 at row 700), the words
  // hide rows 704 to 740, and from row 740 down there is none (0.0): no column longer than 72 px, 0.09 of the
  // frame's height. A plate is about 65 px in radius there, so `tall[1]` 1.1 ends the column by about 72 px.
  // `tallShare`: by layout; 0 on iPad and iPhone, where the fall is not widened and the column is as it was, to the bit.
  columnOwn: { wide: [0.45, 0.95] as [number, number], strip: 0.25, tall: [0.35, 1.1] as [number, number], ripple: 2, tallShare: { desktop: 1, ipad: 0, iphone: 0 } },
  // METHOD 3: the softness comes from a blurred level of the mirror, read four times (D95). Each read takes the
  // level of the mirror whose texel is the step between two reads times `columnSoft`, so the reads join into one
  // soft column with no streak and no dot. FITTED by eye to approved Desktop 01 Now and iPhone 01 Now.
  columnSoft: 1.5,
  // The mirror's grid held on the scene (the gate's touches line: a scrolled frame must move as one rigid whole).
  // The mirror's smaller copies are blocks of its texels, fixed to the target; with the mirror drawn at the frame's
  // own place a scroll of 30 px moved the scene 15 texels over them, and the column, which reads those copies, gave
  // another picture (3.26% of the canvas was not the rest picture 30 px up; 1.73% with this, 0.99% with no mirror at
  // all). So the mirror is drawn with its horizon a whole number of blocks from the layout's rest row, never lower
  // than the frame's own (what is lost is at the mirror's top, over the horizon, where nothing mirrored lies), and
  // the water's reads are moved by the rest. A block is one texel of the largest copy no taller than
  // `mirrorGridShare` of the mirror's height; the column reads no copy smaller than that. At the rest row the frame
  // is the same to the bit. 0 turns it off: the mirror at the frame's own place. `mirrorGridEps`: a row that
  // differs from the rest row by a rounding alone counts as the rest row.
  // LEFT (the lead, Dec 6, 1:15 AM MT: not now). On tree 31 at a scroll of 30 px, 704x396, 2.09% of the canvas is
  // still not the rest picture moved (3.60% without this), about 1.27 points of it in the sea at 3 to 14 of 255.
  // Part is the mirror's height: 198 texels there is not a whole number of blocks, so the smaller copies' texels
  // are not whole blocks (at a frame 384 high, mirror 192, 1.05% against 1.57%). The cure is the mirror target's
  // height in whole blocks, which moves every rest picture. About half a point came with tree 31: not bisected.
  mirrorGridShare: 0.35, mirrorGridEps: 1e-6,
  // Nothing drawn into the mirror stands farther than the bow's plane behind the sculpture, and water beyond a thing
  // cannot mirror it: the mirror's share of the water fades out between these distances past the sculpture, m.
  // (Without it the far water's column reads reached down into the plates' images: blocks under the horizon.)
  mirrorPastM: [0.15, 0.5],
  // A detail page's tight image under the interface's rows. On iPhone the five page names and the dock stand over the
  // frame's foot (names about y 690 to 725, dock 745 to 815 of 852 CSS px: TYPE's figures, Dec 12, 2026), and the
  // Moon's bright image ran through the names: Sun at 2.02 to 1 and Pressure at 2.21 to 1 (MEASURED by TYPE's judge
  // on 2d943abf), under the 3 to 1 a word needs. So the tight image keeps only least of its light below band[0] of
  // the frame's height (0 at the foot) and the whole of it above band[1], by the layout's share. Desktop and iPad
  // hold no row there: 0, as they were to the bit.
  // Week (week): the week's words stand under every pillar on every size, in the pillars' own images. Approved 03
  // holds each image as a darker column with a little light in it, quiet behind the words. So on Week the image is
  // whole at the pillars' feet and at least by the top of the words' rows, by the layout. READ off the approved
  // pictures (shares of the frame's height from the foot; feet / top of the words): Desktop 0.21 / 0.154, iPad
  // 0.25 / 0.134, iPhone 0.273 / 0.18.
  tightFoot: { share: { desktop: 0, ipad: 0, iphone: 1 }, band: [0.215, 0.32], least: 0.08,
    week: { desktop: [0.16, 0.215], ipad: [0.14, 0.25], iphone: [0.185, 0.275] },
    // Week again (Dec 12, 2026): toward night a piece of a pillar's inner thread stands in the mirror many times
    // brighter than the rest of the pillar, and it showed through the quiet as an orange fleck beside the week's
    // words (TOOLS, 6:03 AM; seen on the live page at 8:10 PM under TODAY, FRI, SAT and SUN in turn). On Week
    // the pillars' image holds no channel above this (the light's own scale; the colour is kept).
    // Only inside a pillar's image: where the mirror is covered at `weekEdge` of the frame's width to both sides of
    // the place. The lit lines at the image's two edges (approved 03 holds them) keep their light.
    // `weekFree`: the ceiling above the quiet, in `weekMost`s; the foot line's light (approved 03) passes under it.
    // MEASURED Desktop, 8:10 PM, 25 frames: 6.0 leaves up to 14 orange px a frame, 2.5 none.
    weekMost: 1.0, weekEdge: 0.004, weekFree: 2.5 },
  // THE SEA UNDER THE STORM'S SLAB (Dec 12, 2026, order 278: a missing part). On Storm and Warning the slab's near
  // edge crosses the frame low and the sea shows under it down to the frame's foot. There the fall of the sky's
  // share toward the foot (steepFall, fitted to Now, whose foot is under the dock) left the sea 3, 5, 14 and flat
  // on main 17a7c00e (MEASURED, Desktop, rows 730 to 792 of 792), where approved Desktop 13 has a lit sea, soft
  // ripples, 41, 54, 81 at the foot's left, and the slab's dark image under its edge. A FIRST FORM: where the slab
  // stands and the fall has put the sky out, the sea keeps the sky whole, reads it `skyLow` times as high (the lit
  // band over the line, 44, 48, 78 at the left on main, and not the dark sky higher up) and gives back at least
  // `least` of it. Where the fall is not, the far sea past the slab, nothing is changed.
  // The slab's image: where the mirrored ray of a sea pixel meets the slab's near face (a wall as tall as the
  // slab's top over the water, along its near edge) the sky's share is `image` less, so a dark band, cut by the
  // ripples, lies under the edge, as tall as the face seen; `imageEdge`: the shares of the top's height its upper
  // limit is soft over.
  // The ripples' relief there: the low sky is a soft, even band and by it alone the sea was flat (LAB sf2); the
  // sky's share is times one less `relief` times how much higher the rippled face's mirrored ray leans than the
  // level sea's, as a share of the level sea's, never under or over `reliefLimits`.
  slabFoot: { skyLow: 0.25, least: 0.7, image: 0.85, imageEdge: [0.8, 1.25], relief: 1, reliefLimits: [0.35, 1.8] },
  // METHOD 3: the sea is darker close under a platform, because the platform hides the sky from it. The sky's share
  // of the mirror falls by `underDark` at a plate's rim and recovers over `underReachM` away from it. FITTED by eye
  // to approved Desktop 01 Now (each plate meets the water in a dark line); not yet measured by the ruler.
  underDark: 0.75, underReachM: 0.008, platesMost: 8,
  // Toward the frame's foot the water stops being a mirror of the sky sooner than Fresnel's law alone gives (LOOK:
  // the sheet "deepens to navy ... toward the bottom"). The sky's share of the mirror, and the columns' with it,
  // falls toward `steepLeast` of itself once the cosine between the view and the face seen passes steepFall[0],
  // to 1 / e of the way for each steepFall[1] more; a plate's tight image keeps its whole share.
  // FITTED to approved Desktop 01 Now, window left
  // (x 12 to 92): the water's light over the sky's at the same count of rows from the horizon is 0.72 at 10 rows,
  // 0.68 at 80, 0.35 at 160, 0.27 at 240 and 0.18 at 280 in the picture, where Fresnel alone gave 0.82, 0.65, 0.79,
  // 0.59 and 0.39; the picture's last rows are the body colour alone, the same at the left as at the right.
  // D116: the fall is that curve and no S between two cosines. With the S the left's light by row stood at 1.36,
  // 1.32 and 1.53 times the picture's at 80, 120 and 160 rows under the horizon and at 0.70 at 200: a pale band
  // between the horizon and the plates with a hard foot, where the picture's light falls away evenly. And where the
  // sky's share has fallen the water shows its own colour (`deep`) and not less: with the sky's light dimmed alone
  // the dark side of the sea stood darker (0.038 at 120 rows) than the frame's foot (0.052). FITTED on the join
  // 011a70a: Desktop's left at 40, 80, 120, 160 and 200 rows stands at 0.89, 0.95, 0.87, 1.00 and 0.88 of the picture's.
  // D175: Desktop's fall halved (0.05 to 0.025) with the chop given to the fine set: steeper small faces raise the
  // mean of this curve, and with the old fall the left stood at 1.33 of the picture's brightness with pale faces
  // over 6% of the window (the picture: 1%). With the first cosine lowered instead (0.03) the far water under the
  // horizon went dark (0.83 of the picture's), so the first cosine stays. iPad with 0.03 for the fall stood worse on
  // its dark side (contrast 1.81 of the picture's), so iPad's and iPhone's stay.
  // FAULT 72 (first look on `rainbow`, 8:04 PM MT Dec 5): "the sea is near black and flat". Desktop's fall is
  // shaped (`steepShape`, below) and its width goes from 0.025 to 0.07. MEASURED on the unit's stills, frame 240,
  // main 9c5073f5, against approved Desktop 01 Now in cells of 16 by 9 (mean CIE76 of a cell's mean colour): the
  // row of cells over the plates (row 6 of 0 to 8) stood at L 19 to 23 where the picture has 30 to 37, a
  // difference of 11 to 15 in every cell of it. With the old shape and a width of 0.08 that row came to 6 to 10
  // but the frame's foot went pale and red (row 8: 1.3 to 8.9, L 9.4 for the picture's 6.2), 14 cells worse by
  // over 0.3. With the shape: 0.04, 16 cells better and none worse (mean of all cells 6.37 to 6.11); 0.06, 27
  // better and 3 worse by at most 1.3 (5.85); 0.085, 30 better and 8 worse by up to 4.0 (5.76). The close-up
  // (the approved showcase, same numbers, a nearer camera) gains with it: its sea 10 to 18% of the frame under
  // the horizon at the left goes from L 11.7 to 22.2 at 0.06 and 26.2 at 0.085 (the picture: 51.7). Taken:
  // 0.07, between the two: 27 cells better, 3 worse (the worst 0.6 to 3.0, a cell of row 7 at the left), mean
  // 6.37 to 5.79, cells over 10 from 26 to 16; the close-up's band 11.7 to 24.2. iPad and iPhone: no cell moved.
  steepFall: { desktop: [0.05, 0.07], ipad: [0.08, 0.05], iphone: [0.095, 0.115] }, steepLeast: 0,
  // The shape of that fall, by layout: at 0 the share falls from the first cosine at once, by 1 / e for each
  // steepFall[1] of cosine; at 1 it falls as the square of that count, so the sky is held over the middle of the
  // sea (0.94 of it a quarter of the width in, where the old shape has 0.78) and is gone at the frame's foot all
  // the same (0.0001 at three widths, the old 0.05). iPad's and iPhone's stay 0: not yet tried (their own fits).
  steepShape: { desktop: 1, ipad: 0, iphone: 0 },
  // FAULT 72, the close-up: "the sea is near black and flat". CORRECTED Dec 5, 9:33 PM MT: this comment said the
  // approved showcase (Rain With a Rainbow) shows the sea lighter than its sky. That was read on the wrong rows
  // (the picture's horizon is at row 1236 to 1240 of 1584, not 1071: the rows read were its low sky). The picture's
  // sea is darker than its sky, as on Desktop: left L about 52, 50, 49, 44 under a sky of 61 to 66; right 16.5,
  // 16.7, 15.4, 11.7 under 28 to 34 (bands 0 to 2, 2 to 5, 5 to 10, 10 to 18% of the frame under the horizon).
  // THE TRUE REASON for the key: the fall of the sky's share toward the frame's foot (`steepFall`) is fitted to
  // the screen's camera. With the camera come close the same water is seen much steeper by the frame's middle, and
  // the fall put the sea out there: main 31.2 and 11.8 in the two lower bands on the left where the picture has
  // 49 and 44, and 6.7, 4.5 on the right against 15.4, 11.7. So the read turns with the camera: `closeNear` is the
  // camera's nearness, 1 less its distance from the axis over the layout's own stand
  // (`camera.now[layout].distanceM`), where the close read begins and where it is whole; on a screen the nearness
  // is 0 and the read is the old one to the bit. With the camera close the sky is read at `skyLow` of the mirrored
  // ray's height: the steep faces give back the low sky, not the dark overhead. MEASURED, the unit `rainbow`'s
  // close-up, frame 240: left 58.3, 53.6, 31.2, 11.8 to 60.6, 59.7, 54.9, 41.9; right 11.8, 11.0, 6.7, 4.5 to
  // 16.6, 16.4, 14.5, 9.6. The right is on the picture; the left's first two bands are 8 to 10 too light (left).
  // With the same number on the screen itself (no nearness) Desktop's left went cream down to the plates. A film's
  // dive to the close-up passes through the share smoothly (tests/water-close.test.ts: no step over 0.02 in 400).
  skyLow: { desktop: 0.35, ipad: 0.35, iphone: 0.35 }, closeNear: [0.1, 0.3] as [number, number],
  // THE CURTAINS' IMAGE (the lead's order of Dec 6, 2:55 PM MT: the sea of `northern_lights`, "the curtains'
  // image"; the picture Showcase Northern Lights: "the green reflection lies on the water in long columns broken
  // by the swell"). The curtains are the sky's own (its `AURORA`), and the sea already gives the sky back, so no
  // copy is made and the sea's program is not touched: with the camera close, in the kind whose sky holds the
  // curtains (`kind`, the sky's `AURORA.kind`, held equal by tests/water-curtains.test.ts), two of the sea's own
  // numbers turn with the nearness (`curtainsRead` in curtains.ts). `skyLow` 1: the sky is read at the mirrored
  // ray's own height; at 0.35 the water gave back the dark under the curtains' feet and the sea was navy to the
  // foot. `fallOver`: the width of the fall toward the frame's foot (steepFall's second number) with the camera
  // close; at the screen's 0.07 the image went out a third of the way down, where the picture's is brightest at
  // the foot. MEASURED, the unit's close-up, Desktop, frame 240, mean green of the sea (rows 1290 to 1584) under
  // the left curtains and the right: 9.5, 12.0 before; 49.7, 62.1 with the read alone; 65.0, 92.5 with both; the
  // picture's lit sea 86.9. On a screen the nearness is 0, both numbers are the old ones and no byte moves.
  // `farLift`: this kind's share of the night's dark band under the line (`farLift`, below). The band reads the
  // sky higher than the mirrored ray; under a clear night that is dark sky, under the curtains it was one bright
  // row of them, a flat strip of green and rose about 25 rows deep with a hard top and foot (northern lights K,
  // fault 4; the lead, Dec 8, 2026, 3:59 PM MT). At 0 the strip is gone on the three sizes (MEASURED, a lab cell).
  // `skyLift`: this kind's own, in place of the layout's (`skyLift`, above), by layout (the lead, Dec 8, 2026, 7:46 and
  // 10:59 PM MT). iPhone 0.03 for the layout's 0.08: the sea gave the curtains back from higher in the sky than the
  // picture's and stood too green. MEASURED at 1179x2556, frame 240, the far sea's mean green: 109 at 0.08, 88 to 91
  // at 0.03, the picture 85. iPad stays 0 (at 0.06 four lines of type went over their limit; it waits for the sky's
  // shade), Desktop stays 0. `farLift` under 0: the strip is out by the quarter of a change of kind toward the
  // curtains, not by its end (the share is crossed from 1 and held at nothing from there; see ./curtains.ts).
  // `across` (KINDS, Dec 11, 2026, 3:41 PM MT, live Desktop: "the lights' image on the water is flat green blocks with
  // straight edges"): the sky's curtains are columns with hard sides, and far water, whose waves are too small to
  // draw, gave each back as a block with a ruled edge from the line down. The picture's image is soft at its sides.
  // Under this kind the sky given back is read softly across the bearing: `taps` reads under a bell over `soft` turns
  // of the panorama to each side. Under every other kind the width is 0 and the read is the old one, to the bit.
  // A first form. Tried and left out: the bearing swayed by the long waves' slope (0.03 and 0.12 turns for a slope
  // of one showed no change my eye could find on a Desktop still, frame 120).
  // `dash` (the lead, Dec 11, 2026, 5:09 PM MT: in the picture "the lights' image is broken into level dashes"; ours
  // was one soft wash). A wave's face turned from the eye gives back the low dark under the curtains' feet, not the
  // curtains: under this kind the sky given back is dimmed by `share` where the waves' slope along the eye's line
  // (toward the eye over 0) falls from `toward[1]` to `toward[0]`, only where the waves are drawn (their slope's
  // length from `seen[0]` to `seen[1]`: far water, whose waves are lost, keeps the whole image, as the picture's
  // bright band under the shore). A first form.
  // `columns` (the lead, Dec 11, 2026, 6:41 PM MT: "the head's sea shows level dark and green bands where approved
  // has upright columns broken by ripples"). The sea reads the sky's blurred copy at the mirrored ray's height, and
  // there our curtains are one even green band, so the image was a wash from side to side. On rippled water a low
  // bright thing's image runs down toward the eye as a column: under this kind the image is scaled by the low
  // curtains at the mirrored ray's bearing. The blurred copy is read at the height `low` (the sine), `taps` reads
  // under a bell over `soft` turns to each side and `taps` over `wide`; where the near mean against the wide mean (see the columns' sides, below) rises
  // from `over[0]` to `over[1]` the image goes from `gap` of itself to `lift` times itself. Far water keeps the whole
  // image (the picture's bright band under the shore): the columns come in as the eye's ray falls from `from[0]` to
  // `from[1]` (the sine) under the line. The bearing is the wavy mirror's, so the ripples break the columns' sides.
  // A first form.
  // The columns' sides (SKY, Dec 11, 2026, 8:27 PM MT: on Desktop "the sea right of the last small sculpture has a
  // hard upright edge, dark left of it and bright green right, x about 1320 of 1408, rows 610 to 790"). FOUND by
  // three draws of Desktop frame 120: with the columns off the edge is gone, so it was the water's; the measure was
  // the near mean OVER the wide mean, and beside a dark gap in the curtains the wide mean is small, so the ratio
  // crossed its whole span inside a pixel or two. MEND: the measure is the bounded contrast, near less wide over
  // near and wide together (from -1 to 1, nought on even curtains and where there are none), `over` is in that
  // measure, and both reads are wider (`soft` 0.002 to 0.016 of a turn, `wide` 0.02 to 0.03). MEASURED by
  // /tmp/img/sidestep.py on the same frame, x 2600 to 2800 of 2816, the column mean of L smoothed over 9 px, its
  // steepest rise in L of 255 a pixel in rows 1300 to 1380, 1380 to 1460 and 1460 to 1560: 1.49, 0.58, 1.47 before;
  // 0.36, 0.40, 0.55 now; 0.22, 0.26, 0.39 with the columns off (the waves' own). The sea's mean over rows 900 to
  // 1584 was 54.6 of 255, and is 54.4. Tried and left: the wider reads under the old ratio (the edge stayed).
  curtainsImage: { kind: 'northern_lights', skyLow: 1, fallOver: 0.6, farLift: -3, skyLift: { desktop: 0, ipad: 0, iphone: 0.03 }, across: { soft: 0.004, taps: 5 }, columns: { low: 0.12, soft: 0.016, wide: 0.03, taps: 5, over: [-0.3, 0.4] as [number, number], gap: 0.3, lift: 1.6, from: [0.05, 0.11] as [number, number], sway: 0.3 }, dash: { swell: 3, share: 0.75, toward: [-0.003, 0.003] as [number, number], seen: [0.0005, 0.003] as [number, number] } },
  // The night's level streaks (the lead, Dec 11, 2026, 5:09 PM MT: "Stars' flat dark foot"). MEASURED on approved
  // Clear Night Moon Down, 2816x1584: the sea's foot is 4,9,22 with level streaks, the luma's spread across a band
  // of rows 6 to 10 and its brightest twentieth 23 to 30; ours was 8,15,29 with a spread of about 1. The sea's
  // colour is scaled by a long swell's marks that lie level in the frame: the long set read round the eye, `across`
  // whole tiles round the bearing (whole, so the read has no seam) and `down` tiles to a fall of the eye's ray of
  // 1 in 1, at the copy `level`; from 1 - `dark` between the marks to 1 + `lift` on them (the read's red less a
  // half, over `light`), by `share` of the kind (0 for a kind not named: its program takes the old colour). The marks
  // stand round the eye, so they go with the camera in a move. A first form.
  nightSwell: { share: { stars: 1 } as Record<string, number>, across: 2, down: 16, level: 2, light: [0.004, 0.03] as [number, number], dark: 0.35, lift: 1.2, calm: 0.2, band: [0.27, 0.07] as [number, number], foot: [0.72, 0.95] as [number, number], mid: 0.3, glint: 8, glintAt: [0.008, 0.025] as [number, number], ahead: [0.05, 0.25] as [number, number], flat: [0.8, 0.95] as [number, number], by: { desktop: 1, ipad: 1, iphone: 0.5 } },
  // The lead's order of Dec 5, 9:17 PM MT: with the camera close the lit plane "reads as mist lying on water where
  // the approved has waves the whole way back, darker blue between pale crests". With the same nearness the
  // footprint's softening goes from `footSoft` to `closeSoft` (the waves are kept farther back) and the two sets'
  // gains from `chop` to `closeChop` (the long set carries the picture's broad level swell; the fine set, which
  // crossed it in a hatch on the right, is turned down). MEASURED on the unit `rainbow`'s close-up, frame 240: the
  // standard deviation of L less its mean over 65 px, in the bands 0.5 to 6, 6 to 12 and 12 to 20% of the frame
  // under the horizon, left then right; the picture (read from its own horizon, row 1240) 2.30, 1.87; 9.09, 1.61;
  // 14.82, 3.50; before 0.94, 0.72; 1.64, 0.49; 5.78, 0.98; the numbers after are in the head's report. The far
  // band stays smoother than the picture's: its footprint is longer than the longest wave the tiles carry.
  // Trials: closeSoft 2 with the screen's chop, a fine comb at the foot; 1.5 with [2.6, 0.5], many thin lines;
  // 3 with [3.6, 0.8] and 2 with [3.0, 0.5], the swell right but under the picture's depth.
  closeSoft: 3, closeChop: [2.4, 0.6] as [number, number],
  // The lead's order of Dec 5, 9:53 PM MT: "the far waves stand as even parallel stripes, combed, where the
  // picture's are broken and uneven", and the far band is under the picture's. The tiles' longest wave (0.4 m) is
  // shorter than a pixel's footprint in the far band, and one set alone at one scale reads as a comb. `closeSwell`:
  // with the camera close the long set is read once more, `timesLonger` times longer, turned by `turnDeg` and
  // moved by `offsetM` so its crests cross the long set's, with the gain `gain` times the nearness; it is not
  // read on a screen. `closeCrest`: `crestAcross` with the camera close (a face turned across the view shows as
  // one turned along it: the crests end). The numbers before and after, by `tools/sea_bands.py`, are in the head's
  // report. Trials: gain 2.0 with closeChop [4.2, 0.6] and closeCrest 0.6 put the far left over the picture (3.19
  // against 2.32) and smeared the foot on the right.
  // The picture's waves are coarser and longer than the long set's, not finer (middle band left, by the tool: its
  // strongest spacing 32 rows holding 0.64 of the change, stripes running 84 px across; with closeChop [3.4, 0.6]
  // and the swell 4 times longer at gain 1.7, 12 rows, 0.35, 30 px: many fine short lines, a comb). So weight goes
  // from the long set to the swell: 4 times longer at 3.0 with [2.2, 0.6] gave 48 rows and 6.88 against 8.90;
  // 3 times longer at 3.2 with [2.4, 0.6] gives 32 rows, 0.42, 44 px and 9.58 (the far left 3.27 against 2.32).
  // The far left then stood over the picture and fine (3.27 at 10 rows against 2.32 at 44): closeSoft 2 to 3 and
  // closeCrest 0.25 to 0.1 give the far left 2.28 at 15 rows, stripes running 46 px (38 before, the picture 94),
  // the middle 8.34 (the picture 8.90) with runs of 52 px (44 before, the picture 84).
  closeSwell: { timesLonger: 3, gain: 3.2, turnDeg: 17, offsetM: [1.3, 0.7] as [number, number] }, closeCrest: 0.1,
  // The sea seen from high up (Places, the Map). The long set's tile is 3.2 m a side; from a camera 2 m up a tile is some
  // 50 px wide a little under the horizon and the eye finds its repeat as a grid (MEASURED on Places, Sunny, iPhone:
  // columns 1.6 m apart, half a tile). `high`: with the camera above `fromM` the long set is read once more, turned by
  // `turnDeg`, `timesLonger` longer and moved by `offsetM`, and the two reads stand together at the same slope in
  // all (each by 0.7071), whole by `byM`. At or under `fromM` nothing is read: every screen but Places and the Map.
  high: { fromM: 0.35, byM: 0.8, turnDeg: 33, timesLonger: 1.31, offsetM: [1.7, 0.9] as [number, number], patchM: 2.3, soft: 0.12, slice: 0.61 },
  // The body colour of the water where it is not mirror. FITTED to approved Desktop 01 Now, the bottom rows of the
  // windows left and right (picture 7, 14, 28 of 255; with 0.003, 0.006, 0.02 ours stood at 1, 7, 28).
  // D116: the frame's foot is this colour alone (with the sky's share and the whole mirror off the foot stood
  // unchanged at 10.4, 14.0, 26.8 of 255 against the picture's 7.1, 14.8, 29.2), so its red comes down; and the
  // whole comes down by the share Fresnel's law used to take from it there. FITTED on the join 011a70a: the foot's
  // light 1.04 of the picture's, blue over red 3.60 against 4.25.
  deep: [0.0145, 0.0187, 0.0343],
  // THE SEA AT NIGHT (fault 91; the lead, Dec 6, 2:49 and 3:43 AM MT): "the deep colour takes the light there is".
  // The deep colour was one number at every hour, and the picture's exposure is a fixed curve of the sun's height
  // (0.95 at the horizon, 6 at night): under a dark navy sky the sea stood pale grey blue, brighter than the
  // lowest sky (Clear Night at 11 PM on Desktop, columns 2 to 12 %, row 1250: 78,93,121 against the approved
  // picture's 4,7,18). Its ONE term is the sky's own `seaUp` (src/world/sky/air.ts, `fills`): the light the sea
  // throws back, lit by the sky overhead, the horizon's ring and the sun. With the sun under `fullFromDeg` the
  // deep colour is times the luma of that light now over its luma at `fullFromDeg`, never over 1; at and over that
  // height it is the fitted colour to the bit (the day's stills do not move: frame 600's hashes equal before and
  // after on the three sizes, MEASURED). `luma`: the weights of that luma. Way A (the lead): one sea, one colour,
  // for every reader of `uDeep` (the water, the sky's panorama under the line, the bodies' light from below).
  // `least`, ON TRIAL: the share it never falls under. It stands in for a night's fill the sky does not yet give:
  // `seaUp` reads under 0.0001 of its day value from 12 degrees under the line, and by it alone the sea is 0,0,0
  // from row 1360 down. Fitted to the approved Clear Night, row 1250 and the foot: the picture 4,7,18 and 1,3,12
  // (Moon Down 0,0,2); with 0 ours is 0,1,4 and 0,0,0; with 0.03: 1,4,12 and 0,2,6; with 0.045: 2,7,17 and
  // 2,4,13; with 0.06: 4,10,22 and 3,8,19. The sky's builder is asked for a night's `seaUp` (request Q54): when
  // it gives one, `least` goes to 0.
  // `least` IS 0 (the lead, Dec 6, 5:59 and 6:19 AM MT, by a proof): the sky gives a night's fill since its Q54
  // head (NIGHT.seaLit), and on tree 33 faf567c7 the three Clear Night stills at 11 PM and `thunderstorm`'s
  // Desktop still are the same bytes with 0 as with 0.045 (MEASURED, sha256 of the four files).
  deepLight: { fullFromDeg: 0, least: 0, luma: [0.2126, 0.7152, 0.0722] },
  // The sea under a steep camera (fault 118; the lead, Dec 6, 9:06 and 9:38 AM MT). Under the Map's camera, 60
  // degrees down, the sky's share has fallen to nothing (`steepFall` is fitted to Now's level camera) and the sea
  // was `deep` alone, flat and near black. Approved Desktop 09 has a lit dusk sea: a fine soft chop, rose from the
  // sun's side that is gone by the frame's middle, the sky's blue on the far rows, navy on the right. The term is
  // added to the sea's colour by the camera's own pitch: nothing from `fromDeg` down (every level camera, and the
  // 8 degrees a hand may turn one: the shader skips it whole there, so no pixel of a level camera moves; pinned
  // by tests/water-steep-camera.test.ts), whole by `byDeg`. Its light is the one light()'s, in two parts.
  // The sun's (`Light.sun`, by `light[layout][0]`): where the level sea's mirrored ray leans to the sun (their
  // cosine to the power `sidePow[0]`: 10 has the rose gone by the frame's middle, 6 had it reach there), on the
  // faces turned to the sun: the face's cosine to the sun over the level sea's own (never under `sunLow`), to the
  // power `sharp`.
  // The sky's (`Light.zenith`, by `light[layout][1]`): `sky[0]` everywhere and `sky[1]` more toward the sun's side
  // (the same cosine to the power `sidePow[1]`), by how far the eye's ray is from straight down (one less its
  // fall, over `skyAt`, to the power `skyPow`, never over `skyMost`: the far rows take more), on the faces turned to
  // the bright low sky on the sun's side, `skyDeg` up from the sea, to the power `sharp`.
  // `relief[layout]` is the gain of the slope both read, in three parts: the long set's, the fine set's, and the
  // crossed read's. The long set alone stood as bold regular rows of crests with hard navy troughs (its few
  // trains run one way), and the fine set alone reads as sand, or on iPhone as brushed parallel strokes. The
  // crossed read is the long set once more with its waves `crossBy[layout]` times shorter, turned `crossDeg`
  // degrees and read `crossSoft` levels softer (so its thinnest lines are gone and its lumps stay): it breaks the
  // rows into a chop. One texture read, made under the steep camera alone.
  // iPhone's Map stands 1.75 times closer by the pixel, so its crossed read is shorter still; its pictures
  // (iPhone 09 to 12) have no rose and the headline's type stands on this sea, so its light is low.
  // FITTED to approved Desktop 09 on the Map's judged still (frame 120), box means, the picture's then ours:
  // upper left (92,72,95) and (110,91,105); left middle (42,43,66) and (52,49,71); top middle (57,66,97) and
  // (38,50,85); upper right (11,33,59) and (11,26,53); right middle (5,18,36) and (10,23,46). Before: (7,14,28)
  // in all five. The texture was picked by eye at full size beside approved Desktop 09, iPad 10 and iPhone 11.
  // `knee` (the lead, Dec 7, 12:20 PM MT: the Map's words stood under 3 to 1 on a day's sea, the gains above
  // being fitted at dusk): the sum is multiplied by 1 / (1 + (l * l / knee / knee) ^ 2) ^ (1 / 4), `l` the length
  // of the light a LEVEL sea would take there (no face of a wave is in `l`, so every facet of one place is scaled
  // alike and the waves keep their relief; bent each by its own light they stood as a flat grey card). A dusk's
  // light is well under the knee and passes nearly whole, a noon's is bent to about the knee. No hour, no kind.
  // MEASURED on Desktop's Map, the upper left box before and with it: cloudy 0.301 and 0.172, rain 0.284 and
  // 0.172, hot 0.214 and 0.150, rainbow's dusk 0.1001 and 0.0964; no run of words under 3 to 1 in the four.
  // `hue` (the lead's ruling of Dec 7, 6:47 PM MT: by day the Map's sea stood on a neutral grey, concrete beside
  // Now's slate blue): the light the knee keeps takes the hue of the sea's own deep colour (`uDeep`, the colour
  // Now's sea is built on, so it follows the hour and is nothing at night). Its number: the deep colour is
  // scaled so that its green stands at this share of the grey it replaces; under 1, so the ground is never lighter
  // and the words keep their ratio. `hueBy`, by layout: the hue's share is 1 less what the knee keeps, times this,
  // 1 at most; a dusk's light is barely bent and keeps its own colour. iPhone's is its own (the lead's ruling of
  // Dec 7, 10:11 PM MT): its steep light is the dimmer (`light`, above), so less of it is bent and at 2.4 its sea
  // stood grey beside Desktop's and iPad's. MEASURED on iPhone's Map, the box x 40 to 340, y 150 to 220 CSS px,
  // median sRGB at 2.4, 3.2 and 4: cloudy (102, 112, 133), (99, 112, 138), (97, 112, 142), blue over red 1.30,
  // 1.39, 1.46; rain 1.28, 1.35, 1.43; Desktop's and iPad's read 1.46 and 1.49; no run of words under 3 to 1. It is Now's hue at the Map's lightness, not Now's
  // sea (a listed difference). MEASURED on Desktop's Map, the upper left box's median sRGB before and with it:
  // cloudy (115, 116, 120) and (99, 115, 146) beside Now's sea (73, 91, 118); hot (115, 108, 116) and
  // (103, 107, 135) beside (32, 45, 66). The twelve cases' lowest ratios rose or stood (cloudy 3.41 to 3.48).
  // The low read (the lead's ruling of Dec 8, 2:10 AM MT): `fromDeg` 16 and `byDeg` 30 (20 and 45 before). On the
  // way from Now to the Map the camera has tilted to 21.12 deg at share 0.4 and to 30.00 at half the way (the same
  // on the three sizes), and the sea stood near black under it until the light came in late. MEASURED on Desktop,
  // the open sea's box (x 67 to 98 %, y 75 to 95 %) at share 0.4, luma of 255 before and with it: cloudy 14.7 and
  // 62.5; the showcase day's dusk 13.8 and 20.8. 16 is the least the level cameras leave (the greatest rise a
  // hand may turn, and 8 more: tests/water-steep-camera.test.ts); the Map at rest, at 60, is past both ends and
  // does not move. At share 0.3 (12.96 deg) the gate is shut: that dark is carried, not chased.
  // THE RELIEF BY DAY AND AWAY FROM THE SUN (the water's own find of Dec 12, 2:24 AM MT, under order 278: a part a
  // visitor sees as a blank). Under Sunny, Windy and Cloudy the Map's sea stood as a flat card, and on the showcase
  // dusk its half away from the sun was nearly as flat, where approved Desktop 09 has a chop all over.
  // MEASURED by /tmp/img/relief.py (luma less its 31 px box mean, standard deviation over the box's mean), Desktop
  // frame 120, the upper right box (half size x 760 to 1240): the picture 0.113, ours at dusk 0.032, Sunny 0.011,
  // Windy 0.016, Cloudy 0.011.
  // skySharpFar: the power the sky's fill is read at away from the sun's side (toward it the power stays sharp,
  // by the same cosine and power as the fill's own share, sidePow[1]): a face turned a little from the low sky
  // takes much less of it, so the far half keeps a relief. With 5: dusk 0.081 (the box's mean unmoved, 15,33,65),
  // Sunny 0.024, Windy 0.032, Cloudy 0.025; the dusk's upper left, the sun's side, 0.071 to 0.082 (the picture
  // 0.062).
  // reliefSunMostDeg: under a high sun every face of a low wave takes nearly the same light (a face's cosine to the
  // sun over the level sea's own is 1 less the slope times the sun's cotangent), so the faces are read under a sun
  // no higher than this, on the sun's own side; the light's strength and colour stay the true sun's. Under a lower
  // sun it is the sun itself: the showcase dusk is byte equal with and without it (MEASURED, cmp of two stills).
  // With 12, the foot's left box (x 100 to 500, y 600 to 780 of 1408 x 792): Sunny 0.006 to 0.025, Windy to 0.028,
  // Cloudy 0.015 to 0.029. At 8 the crossed trains stood as a woven cloth over the whole foot (0.038), at 20 the
  // card was nearly whole (0.015). White ink on the brightest thousandth of the ground of those boxes, by
  // /tmp/img/ground.py: 3.95 to 1 at the least (Sunny's foot; 4.41 before).
  // A FIRST FORM, not the picture's sea: ours is soft crossed lumps where the picture has long swell lines with a
  // fine ripple on them, and by day the crossed trains still read as straight strokes at the foot.
  steepCam: { fromDeg: 16, byDeg: 30, relief: { desktop: [3, 0.5, 10], ipad: [3, 0.5, 10], iphone: [3, 0.4, 7] } as Record<'desktop' | 'ipad' | 'iphone', [number, number, number]>, crossBy: { desktop: 2.6, ipad: 2.6, iphone: 4 }, crossDeg: 63, light: { desktop: [0.9, 1], ipad: [0.9, 1], iphone: [0.15, 0.6] } as Record<'desktop' | 'ipad' | 'iphone', [number, number]>, crossSoft: 1.5, sidePow: [10, 1.5] as [number, number], sharp: 1.5, sunLow: 0.05, sky: [0.5, 4] as [number, number], skyAt: 0.25, skyPow: 2, skyMost: 1, skyDeg: 25, skySharpFar: 5, reliefSunMostDeg: 12, knee: 0.55, hue: 0.9, hueBy: { desktop: 2.4, ipad: 2.4, iphone: 4 } as Record<'desktop' | 'ipad' | 'iphone', number> },
  // The night's dark band under the line (the lead, Dec 6, 4:47 and 5:11 AM MT: the band is the water's, under the
  // line only). The approved Clear Night has under its line a dark band about 30 rows deep, of 1584, and under it
  // a lighter band; ours had one flat field from the line down. Far water there reads the sky higher than its
  // mirrored ray: `rise` is added to the sine of the height the sky given back is read at, whole down to `wholeTo`
  // of the frame's height under the line and none by `noneBy`. It is scaled by the sky's own night share
  // (src/world/sky/air.ts, `nightShare`: nothing to the end of civil twilight, whole from the end of astronomical
  // twilight; no switch at an hour), so by day it is nothing and the day's read is the old one, to the bit. By day
  // the same rise was wrong: on Desktop frame 240 it dropped the water 8 to 24 rows under the line from L 101 to
  // 56, where the picture has 103 to 108, and took the join's steepest fall from 3.8 to 6.2, over its bound.
  // FITTED on Desktop at 11 PM, x 88 to 98 %, L at 12/20/30/40/50 rows under the line: the picture 12 13 16 22 24,
  // before 23 23 23 23 23, with it 12 12 14 22 24 (MEASURED Dec 6, as a trial on tree 33 d78d75b8).
  farLift: { rise: 0.25, wholeTo: 0.012, noneBy: 0.029 },
  // THE FAR SEA'S BROAD PATCHES (the lead, Dec 6, 6:01 AM MT: "one gain for the three sizes, not a table by
  // layout: the patches are the world's, one sea"; "a drift that closes over the loop"). The approved Clear Night
  // has, from under its dark band to the plates, broad soft patches of lighter and darker water, the far swell
  // seen at a low angle; ours was one even field there (Desktop at 11 PM, the left: the picture's rows differ by
  // 0.99 and its columns by 1.20, ours by 0.62 and 0.77). The sky the water gives back is scaled by
  // 1 + `gain` * (2 * patch - 1): `patch` is the world's noise read on the water's plane, one tile `tileM` metres
  // along the wind and across it (the noise holds about four patches to a tile, so a patch is about a metre),
  // made soft about `centre` over `soft` on each side. It stands from the foot of the night's band (farLift's
  // `wholeTo` and `noneBy`, so the line's own band is not broken) and from `fromM` metres before the eye (none at
  // the first, whole from the second), so the plates' water is the old one. It drifts along the wind by `turns`
  // whole tiles in a loop: a whole number, so the loop's last frame meets its first (with 1 and a tile of 4 m in
  // a loop of 8 s it is 0.5 m/s, among the wave trains' own speeds). `slice`: the layer of the noise read.
  // MEASURED on trials over 043efd7f at 11 PM (rows, columns): Desktop with 0.15: 0.87, 1.17 on the left and
  // 1.75, 1.72 on the right (the picture 1.40, 1.49).
  farPatch: { gain: 0.12, tileM: [4, 4], centre: 0.5, soft: 0.25, fromM: [0.9, 1.3], turns: 1, slice: 0.19 },
  // The sea under reduced motion (kit/spec/MOTION.md, 2.2: "Reduced motion. Swell at half height; rings stay; crowns
  // become low dimples; no spray."; law M10: "objects keep only slow ambient motion"). Until Dec 11, 2026 the sea
  // had no word for it: a visitor whose device asks for reduced motion saw the same sea as any other. `swell`: the
  // long set's slope in the sea's tile, times this, so every read of the tile has the swell at half its height; the
  // slope the long set loses at each level of the tile goes by its square. The fine set, the rings and the wind's
  // glints are not moved. A first form: the crowns are the rain's, and the storm's spray is not yet a part.
  reduced: { swell: 0.5 },
};
