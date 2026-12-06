// Named settings of the stand-in drawer: numbers no config key names.
// Starting numbers, chosen so the boxes can be told apart; none is measured.

/** The stand-ins' loop, in bars: one bob or one full turn. */
export const LOOP_BARS = 2;

/** A bobbing box rises and falls by this share of its own height. */
export const BOB_SHARE = 0.04;

/** How each part's stand-in moves. A part not named here bobs. */
export const MOVES: Readonly<Record<string, 'turn' | 'bob' | 'still'>> = {
  sky: 'still',
  water: 'still',
  rain: 'still',
  'hour-ring': 'still',
  'small-icons': 'turn',
  'hour-sculptures': 'turn',
  ribbon: 'still',
  pillars: 'still',
  arch: 'still',
  rod: 'still',
  domes: 'still',
  'dome-plates': 'still',
  'map-slab': 'still',
  'storm-slab': 'still',
  'wind-arrow': 'still',
  'pressure-needle': 'still',
  'pressure-ticks': 'still',
  'arch-sun': 'still',
  'sunrise-glow': 'still',
  // The kinds' own parts on Now (from stager_kinds).
  'sunny-horizon-cloud': 'still',
  overcast: 'still',
  'heavy-rain-dark-sky': 'still',
  'thunderstorm-bolt': 'still',
  snow: 'still',
  'ice-fall': 'still',
  'ice-plate': 'still',
  'fog-bank': 'still',
  'haze-band': 'still',
  'smoke-billows': 'still',
  'smoke-embers': 'still',
  'dust-air': 'still',
  'windy-high-cloud': 'still',
  'hot-haze': 'still',
  'cold-halo': 'still',
  'cold-sea-smoke': 'still',
  'tornado-funnel': 'still',
  'tornado-spray': 'still',
  'clear-night-small-stars': 'turn',
  'milky-way': 'still',
  'stars-small-stars': 'turn',
  'partly-cloudy-night-small-stars': 'turn',
  'partly-cloudy-night-sky-cloud': 'still',
  'full-moon-small-stars': 'turn',
  'northern-lights-curtains': 'still',
  'northern-lights-shoreline': 'still',
};

/** The flat colour of each part's box. A part not named here takes `OTHER_COLOUR`. */
export const PART_COLOURS: Readonly<Record<string, number>> = {
  glass: 0xd9e4ee,
  rain: 0x7f9fc0,
  rainbow: 0xe0a060,
  // Dim, near the dusk sky (the lead's word of 6:16 AM MT, Dec 5, 2026): until the ring's glass exists its hours are the quietest stand-in.
  'hour-ring': 0x4a5670,
  platforms: 0xb8c4d0,
  'small-icons': 0xf2c14e,
  ribbon: 0xc9a0dc,
  'hour-sculptures': 0xf2a65a,
  pillars: 0x9fd8cb,
  'instrument-ring': 0xe8d5b7,
  drop: 0x6fb1e0,
  arch: 0xf0b070,
  'moon-ball': 0xd8d8f0,
  domes: 0xcfe8f0,
  'dome-plates': 0x8fa0b0,
  'storm-sculpture': 0x9a8fc0,
  rod: 0xe6e6e6,
  'map-slab': 0x6f9f8f,
  'storm-slab': 0x6f9f8f,
  'map-clouds': 0xeeeeee,
  // The objects of SCREENS section 4 staged as named stand-ins (kit/sheets/stage.md section 11).
  'sunrise-glow': 0xf6a04a,
  'arch-sun': 0xf7c948,
  'wind-arrow': 0x7fd0e8,
  'pressure-needle': 0xe86a5a,
  'pressure-ticks': 0xf4efe4,
  'moon-stars': 0xfff4c8,
  'storm-cells': 0x9a6fe0,
  'dome-weather': 0xf2c14e,
  // The kinds' own parts on Now (from stager_kinds).
  'sunny-rays': 0xf7dc8a,
  'sunny-orb': 0xf2c14e,
  'sunny-core': 0xf08a2a,
  'sunny-horizon-cloud': 0xf0f0f0,
  'partly-cloudy-cloud': 0xd9e4ee,
  'partly-cloudy-sun': 0xf2c14e,
  'cloudy-front-cloud': 0xd9e4ee,
  'cloudy-back-cloud': 0x8a96a4,
  overcast: 0x8a94a0,
  'rain-cloud': 0xd9e4ee,
  'showers-cloud': 0xd9e4ee,
  'showers-sun': 0xf2c14e,
  'heavy-rain-cloud': 0xd9e4ee,
  'heavy-rain-dark-sky': 0x4a525e,
  'thunderstorm-cloud': 0xd9e4ee,
  'thunderstorm-lightning': 0xc8a8ff,
  'thunderstorm-bolt': 0xd9c8ff,
  'snow-cloud': 0xd9e4ee,
  'snow-cap': 0xffffff,
  snow: 0xf2f2f8,
  'blizzard-cloud': 0xd9e4ee,
  'blizzard-plume': 0xf4f8fc,
  'ice-cloud': 0xd9e4ee,
  'ice-icicles': 0xbfe0f0,
  'ice-fall': 0x7f9fc0,
  'ice-plate': 0xcfe8f0,
  'fog-cloud': 0xd9e4ee,
  'fog-bank': 0xb0b8c0,
  'haze-rays': 0xf7dc8a,
  'haze-orb': 0xf2c14e,
  'haze-band': 0x9a8a60,
  'smoke-rays': 0xf7dc8a,
  'smoke-orb': 0xf2c14e,
  'smoke-billows': 0x5a4030,
  'smoke-embers': 0xd06030,
  'dust-streams': 0xd9e4ee,
  'dust-heap': 0x8a6a40,
  'dust-air': 0xb08a5a,
  'windy-streams': 0xd9e4ee,
  'windy-vapour': 0xffffff,
  'windy-high-cloud': 0xf4f4f8,
  'hot-rays': 0xf7dc8a,
  'hot-orb': 0xf2c14e,
  'hot-thermometer': 0xd04030,
  'hot-haze': 0xe8b070,
  'cold-crystal': 0xd9e4ee,
  'cold-halo': 0xf8f8ff,
  'cold-thermometer': 0x4080d0,
  'cold-sea-smoke': 0xdfe8f0,
  'tornado-cloud': 0xd9e4ee,
  'tornado-spiral': 0x504860,
  'tornado-funnel': 0x707880,
  'tornado-spray': 0xe0e8f0,
  'hurricane-spiral': 0x504860,
  'hurricane-eye': 0x304050,
  'clear-night-crescent': 0xd9e4ee,
  'clear-night-mist': 0xc0c8d8,
  'clear-night-small-stars': 0xf0f0ff,
  'milky-way': 0x8088b0,
  'stars-star': 0xd9e4ee,
  'stars-small-stars': 0xf0f0ff,
  'partly-cloudy-night-crescent': 0xd9e4ee,
  'partly-cloudy-night-cloud': 0xd9e4ee,
  'partly-cloudy-night-small-stars': 0xf0f0ff,
  'partly-cloudy-night-sky-cloud': 0x30384a,
  'full-moon-sphere': 0xd9e4ee,
  'full-moon-small-stars': 0xf0f0ff,
  'northern-lights-crescent': 0xd9e4ee,
  'northern-lights-ice-crystals': 0xbfe0f0,
  'northern-lights-curtains': 0x60d090,
  'northern-lights-shoreline': 0x101418,
};
export const OTHER_COLOUR = 0xa0a0a0;

/**
 * The quiet stand-ins (the lead's word of 6:16 AM MT, Dec 5, 2026): a part named here is drawn at this share of its staged
 * box, about the box's middle. The staged box is not changed: it stays the picture's (the hour ring's is the small
 * sculpture's box, measured on approved iPad 01 and iPhone 01). A starting number, by eye: the twelve hours of the ring
 * were the loudest stand-in on iPad and iPhone as whole boxes.
 */
export const QUIET_SIZE_SHARES: Readonly<Record<string, number>> = { 'hour-ring': 0.3 };

/** The share of the flat colour each face of a box takes, so its shape reads with no light: +x, -x, +y, -y, +z, -z. */
export const FACE_SHARES = [0.8, 0.62, 1, 0.45, 0.9, 0.7] as const;

/**
 * The edges of a stand-in box are drawn as lines in its own colour times this (fault 18 of kit/FAULTS.md: a pale box on a near-white
 * ground barely separated). A starting number, by eye. A round shape has its own shading, a thin part is lines already.
 */
export const EDGE_SHARE = 0.5;

/** The flat sky at the middle of the night and at noon; between them it follows the hour. */
export const SKY_NIGHT = 0x0b1026;
export const SKY_NOON = 0x8fb8e0;

/** The flat sea is the sky's colour times this. */
export const SEA_SHARE = 0.55;

/** The sea reaches this share of the camera's far distance on every side. */
export const SEA_REACH = 0.95;

/**
 * A stand-in is drawn as a thin slab at its object's own plane, the upright
 * one through its centre that faces the camera at rest, so the box seen is
 * the box staged and not a near face standing half a depth closer. The slab
 * is this share of the object's depth thick.
 */
export const SLAB_SHARE = 0.02;

/**
 * The parts that keep their depth. Those that lie on the water: their depth is their shape. And the Map's storm cell (the lead's
 * word of Dec 6, 2026, 9:24 AM MT): a round body over the slab, seen from the Map's camera 60 degrees up, where an upright slab
 * shows half the height its box is seen at (51.5 px on Desktop and 49 on iPad where the pictures' cloud is 92 and 100).
 */
export const FLAT_PARTS: ReadonlySet<string> = new Set(['map-slab', 'storm-slab', 'dome-plates', 'platforms', 'ice-plate', 'storm-cells']);

/** The stand-in's shape by part; a part not named here is a box. Each shape fills the object's own box (D40). */
export const SHAPES: Readonly<Record<string, 'cone' | 'sphere' | 'ring'>> = {
  'tornado-funnel': 'cone',
  'full-moon-sphere': 'sphere',
  'moon-ball': 'sphere',
  'sunrise-glow': 'sphere',
  'arch-sun': 'sphere',
  'storm-cells': 'sphere',
  'sunny-orb': 'sphere',
  'haze-orb': 'sphere',
  'smoke-orb': 'sphere',
  'hot-orb': 'sphere',
  'cold-halo': 'ring',
  'instrument-ring': 'ring',
};

/** Steps round a cone, a sphere or a ring, and round a ring's tube. */
export const ROUND_STEPS = 48;
export const TUBE_STEPS = 12;

/** A ring's tube radius as a share of the ring's outer width. */
export const RING_TUBE_SHARE = 0.04;

/** A round shape's brightness from its foot to its top, as shares of the part's colour, so its form can be read. */
export const ROUND_SHADES = [0.6, 1] as const;

/** The ground the stand-in drawer clears to when it draws a frame alone (`drawer: 'standins'` in src/world/index.ts): black. */
export const ALONE_GROUND_COLOUR = 0x000000;

/**
 * The stand-in's vapour state (fault 27, the lead's order of Dec 5, 2026): during a move a stand-in whose glass is not clear is drawn
 * as the same box, paler, by the vapour in its outline. At full vapour it is seen at this share of whole, in this colour.
 */
export const VAPOUR_SEEN_SHARE = 0.6;
export const VAPOUR_COLOUR = 0xe8eef6;

/**
 * The thin stand-ins (Q6 and Q9 of kit/REQUESTS.md, faults 13, 14 and 28): a part named here is light in the sky, not a body, and its
 * solid box lay on the interface's type or hid a day's object (the aurora's curtains across the top strip, the Milky Way beside the
 * header's hours, the bolt's pole on a platform). It is drawn as the lines of its box alone, at this share of whole, so what stands
 * behind or on it reads. The staged box is not changed. The lines are the box's corners (`THIN_CORNER_SHARE`).
 */
export const THIN_SEEN_SHARES: Readonly<Record<string, number>> = {
  'northern-lights-curtains': 0.25,
  'milky-way': 0.25,
  'thunderstorm-bolt': 0.25,
  // Fault 85 and Q48 (the lead's walk of the deployed bytes, Dec 5, 2026): the far parts and the wide parts of air. Each is a deck, a
  // bank, a band or the air itself, staged across the whole frame; its solid slab lay behind the white type (the fog's bank under
  // "Feels like" and the four facts, an overcast deck under the header at night, where the frame's light turns a pale slab white).
  // Found by a run of `tests/standin-type.mjs` on the 25 kinds, by day and by night, on the three layouts.
  overcast: 0.25,
  'windy-high-cloud': 0.25,
  'partly-cloudy-night-sky-cloud': 0.25,
  'heavy-rain-dark-sky': 0.25,
  'sunny-horizon-cloud': 0.25,
  'smoke-billows': 0.25,
  'haze-band': 0.25,
  'northern-lights-shoreline': 0.25,
  'cold-sea-smoke': 0.25,
  'hot-haze': 0.25,
  'fog-bank': 0.25,
  'dust-air': 0.25,
  'smoke-embers': 0.25,
  snow: 0.25,
  // The blizzard's plume is blown east of the sculpture, across the hours' first column on Desktop ("2 PM" to "5 PM" at 1.09 to 1 by night).
  'blizzard-plume': 0.25,
  // The ice's fall is the column under the sculpture, as the snow's is: the ring's NOW label stands before it on iPad and iPhone.
  'ice-fall': 0.25,
};

/**
 * A thin part's lines (the lead's order of Dec 6, 2026, 12:44 AM MT): the whole lines of a box, and the slant across each face,
 * ran through rows of type (the blizzard's plume through the hours' labels, the air's box slantwise across the frame) and read as
 * a new mark. A thin part is its box's eight corners alone: at each, a tick along each of the three edges that meet there, this
 * share of that edge long. A part wider than the frame has its corners outside it and leaves nothing in the frame; it is still
 * staged, named and flagged in code, and listed in parts/PARTS.json.
 */
/**
 * A box of air inside a solid part: an object of the part named here whose `values.piece` is the word named is drawn thin, as a
 * part of `THIN_SEEN_SHARES` is, at this share. Today the fall's box under the weather in a dome of Places (the lead's ruling b of
 * Dec 6, 2026, 6:20 AM MT: the room from the body's base down to the plate, for the rain, the bolt or the pooled fog): the picture
 * has air there under a sun or a moon, so a solid slab from every body down to its plate would be a pillar no picture has.
 */
export const THIN_PIECES: Readonly<Record<string, Readonly<Record<string, number>>>> = {
  'dome-weather': { fall: 0.25 },
};
export const THIN_CORNER_SHARE = 0.12;

/**
 * The rule the list above follows, held by `tests/standin-thin.test.ts`: a part a kind stages far away (`farAway`) is thin, and so
 * is a part it stages in the air (`inAir`) wider than this many widths of the sculpture. A narrower part of air stands at the
 * sculpture's foot (the ice's plate, the tornado's spray) and stays a body.
 */
export const AIR_WIDE_SHARE = 2;

/**
 * A stand-in's body under the frame's exposure (the lead's order of Dec 6, 2026, 12:44 AM MT: at night no stand-in burns). The lit
 * frame multiplies everything by an exposure that follows the sun's height: 0.3 at noon, 0.5 at the showcase moment (the sun 7.5
 * degrees up), 0.95 at the horizon and 6 in the night, which lifted every pale stand-in to a white box with a glow round it. A
 * body is lifted by no more than `most` while the sun is up (the showcase moment's lift: by day and at the moment nothing
 * changes), and by no more than `night` once the sun stands `fallDeg` under the horizon (the noon's lift: the palest part is then
 * a grey that white type reads on at 3 to 1), falling evenly between. Both are under the glow's threshold of 1.
 */
export const BODY_LIFT = { most: 0.5, night: 0.3, fallDeg: 6 } as const;

/**
 * A strike as an event on a stand-in (the lead's order of Dec 5, 2026): while the frame carries the event `STRIKE_EVENT`, a part of
 * `STRIKE_PARTS` is lit toward `STRIKE_COLOUR` by the event's strength times what is left of it (whole at its start, none at its
 * end). A stand-in of the strike, as the box is of the sculpture. No bolt: the plain bar that stood under the box (0.6 of its
 * height long, 0.04 of its width across) read as a grey pillar under the Storm page's sculpture and is left out until a sculpture
 * can hold a bolt (the lead's ruling b of Dec 6, 2026, 6:14 AM MT).
 */
export const STRIKE_EVENT = 'lightning.strike';
export const STRIKE_PARTS: ReadonlySet<string> = new Set(['storm-sculpture']);
export const STRIKE_COLOUR = 0xffffff;
