// The street's named fallback (kit/spec/FILM.md, The street: fallback and
// proof shot; the lead's ruling 1, Dec 5, 2026): no generated video, no walker,
// no hand. The phone alone against the build's own still plate. Every number
// here is a starting number, to be judged on a frame.

export const STREET = {
  /** The kept still of the street without the walker (assets-src/street/RECIPE.md, The fallback's plate). It fills the frame (cover). */
  plate: 'assets-src/street/Weather App - Street Plate Empty - 1672x941.png',
  /** Stands in for the plate until it is in main: the plate of the walk, with the walker in it. */
  plateUntilMerged: 'assets-src/street/Weather App - Street Plate The Walk - 1672x941.png',
  plateSize: { width: 1672, height: 941 },
  /** cut/SHOTS.md, Shot 1, Fallback: 35 mm, the phone upright 0.80 m away, its centre at 0.38 of the width and half the height. */
  lensMm: 35,
  distanceM: 0.8,
  centre: { x: 0.38, y: 0.5 },
  /** The walk's movement: a rise and fall of 0.4% of the frame's height on every beat (kit/spec/MOTION.md, 10, The phone). */
  walkShare: 0.004,
  /** The walk eases to rest over the bar of this cue. */
  walkRestsOverBarOf: 'home:glint',
  /** Chosen: the still plate takes the film's slow push, 1% a bar, so no frame of a held still is the frame before it. */
  platePushPerBar: 0.01,
  /** The blur of the plate where the street is soft behind the phone, film px, and its dimming. */
  softBlurPx: 14,
  softBrightness: 0.8,
  /**
   * `return:bow`: the street comes sharp over this many beats, ending on the cue (the phone is leaving the frame).
   * kit/spec/FILM.md names no length for it: 1 beat, a stand-in number. Before (Preview 03, frames 6238 to 6240) the
   * plate went from blurred to sharp, and 5% smaller, in one frame.
   */
  sharpensOverBeats: 1,
  /** `street:pocket` with no pocket: the phone begins to rise toward the eye, so the cut on 5.1 is one step nearer. */
  rise: { toDistanceM: 0.68, toCentre: { x: 0.44, y: 0.48 } },
} as const;

/** The drops on the glass: a stand-in of flat beads, placed without chance from their own numbers. */
export const DROPS = {
  /** These land on the frame of `street:drops`. */
  onTheCue: 3,
  /** Then one more every this many beats until `street:rain`. */
  everyBeatsAtFirst: 0.5,
  /** From `street:rain` the rain is steady: one every this many beats. */
  everyBeatsSteady: 0.125,
  /** A drop's ring spreads for this many frames after it lands. */
  ringFrames: 14,
  /** Radius of a bead, as a share of the pane's width: from, to. */
  radius: [0.012, 0.03],
  /** From `street:rain` a bead slides down the glass this share of the pane's height each beat. */
  slidePerBeat: 0.004,
  /**
   * How a bead is painted: clear water on dark glass, so the glass shows through it. Its light is the plate's own
   * (the mean round the phone, as a hue): a glint on the side the plate is brighter, and a crescent on the far rim
   * where the water bends that light. Strengths are shares of full; places and sizes are shares of the bead's width.
   */
  look: { body: 0.06, glint: 0.95, glintAcross: 0.3, glintDown: 0.3, glintSize: 0.2, crescent: 0.7, crescentFrom: 0.62, ring: 0.7 },
} as const;

/**
 * Where drops land on the wet ground of the plate (kit/spec/FILM.md, part 1: rings in the puddles), placed without
 * chance from their own numbers, in the plate's own space so they ride its push. On wet stone a drop makes no ring:
 * it is a small short splash, the plate's own pixels laid again through a dot, moved `bendPx` and brighter by `gain`
 * of themselves, and only as far as the ground there is wet (`wet`). The rings are in the standing water: POOLS.
 */
export const GROUND_RINGS = {
  /** The wet ground on the plate, as shares of its width and height: from the far end of the street to the near edge. */
  ground: { left: 0.04, right: 0.96, top: 0.6, bottom: 0.99 },
  /** A place for a drop comes up this many times a beat; the rain's share of them (`rainShare`, RAIN_COURSE) hold one. */
  placesPerBeat: 32,
  /** A ring spreads and fades over this many beats. */
  lifeBeats: 1.5,
  /** Its widest radius as a share of the plate's width: at the far end, at the near edge. */
  radius: [0.006, 0.032],
  /** How flat the ellipse lies: its height over its width, at the far end and at the near edge. */
  flat: [0.2, 0.38],
  /**
   * Where the ground is wet enough to mirror, read from the plate's own pixels: a pixel's wetness runs from 0 at the
   * luminance that `fromShare` of the ground's pixels lie under to 1 at the one `toShare` lie under. Start numbers.
   */
  wet: { fromShare: 0.25, toShare: 0.9 },
  /** How far a new ring moves the mirrored light, film px down the frame; it falls to nothing as the ring spreads. A start number. */
  bendPx: 4,
  /** How much of its own light a new ring adds to the wet under it: 1 would double it. It falls to nothing as the ring spreads. A start number. */
  gain: 1.5,
  /** The splash where the drop lands: a point of the same bent light for this share of the place's life. */
  splashShare: 0.2,
  /**
   * A splash is seen only on the brightest wet stone, under the lamps, not everywhere (the lead's word of Dec 6,
   * 2026 for the fourth tuning): where the ground's wetness (`wet`) is this share of whole and over. A start number.
   */
  splashWet: 0.7,
} as const;

/**
 * The standing water on the plate and the rings in it (the lead's order of Dec 6, 2026, item 3). A pool is found by
 * the plate's own smooth mirror, not by brightness: stone is rough and lit warm by the lamps, standing water is
 * smooth and mirrors the cool sky. A ring is not drawn: it moves the plate's own pixels outward from the drop along
 * its radius, in crests behind a front that widens and dies. No line, no colour, no light of ours. Start numbers.
 */
export const POOLS = {
  /** Roughness is the mean, over a box of `boxPx`, of how far a pixel's luminance stands from its 3 px neighbourhood. A pool is among the smoothest `smoothShare` of the ground. */
  smoothShare: 0.4,
  /** Coolness is blue over red, each a mean over the same box. A pool is at or over the coolness that `coolShare` of the ground lies under. */
  coolShare: 0.96,
  boxPx: 9,
  /** Smooth cool patches smaller than this many plate px are not pools. */
  minPx: 600,
  /**
   * A piece is water only if, over the whole of it, blue stands over red by this much: the sky's mirror. The near
   * stone, out of focus, is smooth too, but grey. MEASURED on this plate, Dec 6, 2026: the two pools 1.09 and 1.15,
   * every other smooth piece 0.98 to 1.02.
   */
  pieceCool: 1.05,
  /**
   * A ring lands where the water mirrors a light (the lead's ruling of Dec 6, 2026: "the mirrored lamp and sky must
   * wobble"): of the pool's pixels, those whose mirror within `lightReachPx` plate px has the most contrast, the
   * top 1 less `lightShare` of them. Start numbers.
   */
  lightReachPx: 14,
  lightShare: 0.6,
  /**
   * The standing water the finder cannot find, traced by hand on the one plate named here and joined to what the
   * finder finds: a matte on a fixed plate (the lead's ruling of Dec 6, 2026, 4:20 AM MT). MEASURED Dec 6, 2026:
   * the finder (smooth and cool) takes the sky's mirror only, 9,609 plate px; the lamp mirrored in the near puddle
   * and the warm walls mirrored beside it are water too and are not in it, and no number of the plate parted warm
   * mirror from wet stone (fine roughness: warm mirror 2.0, lit stone 2.25, the lamp's mirror 7.95).
   * The points are in the plate's own pixels (x from its left edge, y from its top; the plate is `platePx` wide and
   * high). They were read by eye off the plate enlarged four times under a grid of lines 20 plate px apart, along
   * the line where the water's mirror meets the wet stone. One outline: the near puddle, 16 points.
   * `plateSha256` is that plate's file. tests/film-street.test.ts holds the same hash against the file itself, so
   * another plate fails there until the trace is done again; on any other plate no trace is laid (loadStreet).
   */
  traced: {
    plate: 'assets-src/street/Weather App - Street Plate Empty - 1672x941.png',
    plateSha256: '7939d27fb6790b2456a238851ef7d6211ca7ce4771b8a07f94c817ea322cdcfa',
    platePx: [1672, 941],
    outlines: [
      [[1143, 741], [1200, 744], [1280, 747], [1350, 750], [1400, 758], [1440, 765], [1495, 772], [1480, 778], [1440, 792], [1400, 790], [1345, 787], [1290, 780], [1240, 775], [1195, 771], [1160, 770], [1143, 765]],
    ],
  },
  /** A pool's gaps narrower than this many plate px are water too: a lamp mirrored in it is warm, and it is still the pool. */
  fillPx: 15,
  /** A ring fades out over this many plate px at a pool's edge. */
  edgePx: 7,
  /**
   * A place for a ring in the pools comes up this many times a beat; the rain's share of them (`rainShare`) hold one.
   * The pools are a few percent of the ground, so by area alone they would hold 2 of the 48 places alive: this
   * is over their share, so that a ring can be found while the rain is thin. A decision, named in the report.
   */
  placesPerBeat: 16,
  /** A ring's widest radius as a share of the plate's width: at the far end, at the near edge. */
  radius: [0.0144, 0.0765],
  /** How many crests follow the front, and how much of the ring's radius they take up: so they widen as it grows. */
  crests: 2.5,
  trainShare: 0.8,
  /**
   * How far a new ring moves the pixels outward at its front, as a share of the plate's width: at the far end, at
   * the near edge. It falls to nothing as the ring spreads. Six tenths of the third tuning's (0.046, 0.092): with
   * the near puddle's mirrored lamp in the water (POOLS.traced) those shredded the lamp into arcs; at these it
   * wobbles and is still a lamp (clip of 2 s from frame 6240, 1920x1080 and 960x540, Dec 6, 2026).
   */
  bend: [0.028, 0.055],
  /** A pixel is never moved from further in than this share of its own way from the drop: nothing crosses the centre. */
  bendMostOfRadius: 0.9,
} as const;

/**
 * The course of the street's rain (kit/spec/FILM.md lines 212, 216, 224; the lead's ruling of Dec 6, 2026): ONE
 * share of the steady rain, read by the rain in the air and by the ground's rings and splashes (`rainShare` in
 * ./air.ts). The steady rain is the kind `steadyKind`; rain with sun is the kind `withSunKind`. Their rates are
 * config/showcase.json's, read by these names, and the shares come from them through the rain part's own table
 * (`bornAtRate`): no share after the first drops is typed here.
 */
export const RAIN_COURSE = {
  /** The share of the steady rain that falls from `street:drops` until `street:rain`: the first drops. A start number. */
  firstDrops: 0.1,
  steadyKind: 'rain',
  withSunKind: 'rainbow',
  /** The rain thins from this cue and has reached rain with sun ON the second; from there it goes on down to the table's first row on the last frame. */
  thinsFromCue: 'return:hand',
  withSunOnCue: 'return:bow',
} as const;

/**
 * The rain in the air over the street (./air.ts). The drops, their births, their fall speed and their lean are the
 * rain part's; these are the street's own numbers, each a start number.
 */
export const STREET_AIR = {
  /**
   * The street's air holds each slot of the rain part's list this many times. One slot list is the fall under one
   * small cloud, about 2 feet across; a street is a few hundred times that air. Set once by eye, at the steady rain
   * only, at 960 by 540 and at 3840 by 2160; every count after it is the table's.
   */
  tiles: 4,
  /** How far away the drops are, metres: from the plate's focus to the far end. Nothing is drawn nearer than the phone. */
  depthM: [4, 40],
  /** The lens stands this high over the ground, metres: a drop ends where the ground is at its depth. */
  cameraHeightM: 1.5,
  /** The fall a drop's lean is worked over by the rain part's `leanTan`, metres: from the roofs. */
  fallM: 10,
  /** The drops fall over the frame's width and this share past it on each side, so the lean leaves no bare edge. */
  pastFrame: 0.15,
  /** A streak is drawn this many times as wide as its drop (the eye sees its glare, not its glass), and never thinner or shorter than these, film px: a thinner one is drawn at the least width with less light. */
  widen: 3,
  leastWidePx: 1,
  leastLongPx: 2,
  /**
   * A streak has no colour of its own: it is the plate's own colour behind it, added at `gain` times the plate's
   * own luminance there (0 to 1). So it is bright in front of a lamp or a lit window and gone against a dark wall.
   */
  gain: 0.9,
  /** The plate is read for that light at this share of its size. */
  lightRead: 0.125,
  /** The one flat lobe handed to the rain part's `buildSlots` in `streetSlots` (Q50 replaces it): its underside this high, its radius. */
  flatLobe: { underM: 0.5, radiusM: 100 },
} as const;

/** The plate's light sliding on the wet phone from `street:rain`: one pass of a soft band every this many bars. */
export const SHEEN = { everyBars: 1, width: 0.5, strength: 0.22 } as const;

/** The screen lighting through bar 5: a glow on the dark glass from `home:phone`, whole on `home:wake`. Stand-in. */
export const SCREEN_LIGHT = { fromCue: 'home:phone', toCue: 'home:wake', colour: '#1d2a44' } as const;

/**
 * The sunbreak on the plate in the return (kit/spec/FILM.md line 215: "the sun breaks through while the phone is
 * lowered"; line 224: "rain with sun by `return:bow`"). The plate is a still with no sun of its own in it, so the break
 * is a gain on the plate's own numbers: every pixel times 1 + `gain`, by degrees from cue to cue. No colour is added.
 * `gain` is a start number.
 */
export const SUNBREAK = {
  fromCue: 'return:hand',
  toCue: 'return:bow',
  gain: 0.12,
} as const;

/**
 * The bow over the plate, a stand-in of light in the plate's sky (SKY). It does not shoot: the whole arc comes up
 * together from `return:hand`, stands on `return:bow`, and is at its most on `return:hold`.
 */
export const BOW = {
  /** The bow is in the frame's numbers from this cue. Its light is the sunbreak's times what the rain allows; see `inFullRain`. */
  fromCue: 'return:hand',
  /**
   * Centre and radius as shares of the frame's width and height: the far end of the street, in the sky ahead. The
   * centre's x is the middle of the plate's sky; its y leaves the bow's top about 45 px under the frame's top edge.
   */
  centre: { x: 0.62, y: 0.65 },
  radius: 0.34,
  /**
   * The width of one of the six colours, film px. Six of them are 30 px on a radius of 653: 4.6% of it, the true
   * bow's share (red at 42.5 degrees, blue at 40.6: kit/03-METHOD.md, 8). Until Dec 12, 2026 it was 7 (6.4%).
   */
  bandPx: 5,
  /** Red outside to violet inside, the colours of light, not of paint: they are screened on a dark sky. */
  colours: ['#ff4136', '#ff8a2a', '#ffd83a', '#4fd06a', '#3f8cff', '#7d5cf0'],
  /** How much of the bow's light each colour has: the blue and the violet of a real bow are its weakest. */
  shares: [1, 0.96, 0.9, 0.8, 0.68, 0.5],
  /**
   * The bow's light at its most, as the alpha of its colours screened on the sky. Until Dec 12, 2026 it was 0.8 on
   * paler colours and the bow read as a painted band (SEEN on frame 6330): the sky shows through a real bow.
   */
  strength: 0.62,
  /**
   * The sky inside a bow is lighter than the sky outside it. A faint light of this colour, at this alpha at its most
   * against the band, gone this share of the radius inward.
   */
  inside: { colour: '#c4d4ff', strength: 0.1, reach: 0.3 },
  /**
   * A real bow is not one brightness all the way round: it is strongest low, where the eye looks through the most
   * rain. The top of the arc has this share of the light; the whole of it stands from this share of the radius down.
   */
  top: { least: 0.8, reach: 0.3 },
  /**
   * The share of its most that the bow has while the sun is first out; the rest comes by degrees from `wholeFromCue`
   * to `wholeOnCue`, the bow's own two cues (the lead's ruling of Dec 6, 2026: the bow's rise does not move with the
   * rain's course). So it stands at 0.80 of its most on `return:bow` and is whole on `return:hold`. A start number.
   */
  inFullRain: 0.6,
  wholeFromCue: 'return:hand',
  wholeOnCue: 'return:hold',
  /** The bow's own softness: each of its two edges fades over this many film px, with no corner in the fade. A start number (6 until Dec 12, 2026). */
  soft: 11,
} as const;

/**
 * Where the plate is sky, read from its own pixels (kit/spec/FILM.md, The street: fallback: "the bow is drawn in the
 * sky over the same plate"; "a real rainbow in a real sky"): a pixel is sky where its blue is over `blueOverRed` times
 * its red and not under its green, and it is joined to the frame's top edge through such pixels. The bow is light in
 * the sky only, so roofs, walls, trees and the lamp stand in front of it. `edgePx` softens the mask's edge, in the
 * plate's own px. Start numbers; measured on the kept plate Dec 5, 2026: 1.3 lets a corner of a wall through, 1.5 does not.
 */
export const SKY = { blueOverRed: 1.5, edgePx: 2 } as const;

/** A touch with no hand: a ripple of light on the glass. Radius as a share of the pane's width, from and to. */
export const RIPPLE = { radius: [0.06, 0.34], strength: 0.75 } as const;
