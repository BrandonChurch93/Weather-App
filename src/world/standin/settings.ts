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
};

/** The flat colour of each part's box. A part not named here takes `OTHER_COLOUR`. */
export const PART_COLOURS: Readonly<Record<string, number>> = {
  glass: 0xd9e4ee,
  rain: 0x7f9fc0,
  rainbow: 0xe0a060,
  'hour-ring': 0xf0e6d0,
  platforms: 0xb8c4d0,
  'small-icons': 0xf2c14e,
};
export const OTHER_COLOUR = 0xa0a0a0;

/** The share of the flat colour each face of a box takes, so its shape reads with no light: +x, -x, +y, -y, +z, -z. */
export const FACE_SHARES = [0.8, 0.62, 1, 0.45, 0.9, 0.7] as const;

/** The flat sky at the middle of the night and at noon; between them it follows the hour. */
export const SKY_NIGHT = 0x0b1026;
export const SKY_NOON = 0x8fb8e0;

/** The flat sea is the sky's colour times this. */
export const SEA_SHARE = 0.55;

/** The sea reaches this share of the camera's far distance on every side. */
export const SEA_REACH = 0.95;
