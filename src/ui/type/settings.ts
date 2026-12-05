// Named settings of src/ui/type/: the numbers of kit/spec/SCREENS.md,
// section 8, that no config key names, and the few this folder chose where
// the kit gives none.

/** The one family. The name the @font-face rule and every role use. */
export const FONT_FAMILY = 'Inter';
/** What follows it in the stack. Never seen in a captured frame: the app waits for the font. */
export const FONT_FALLBACK = 'system-ui, sans-serif';
/** The font file as the page asks for it (Vite serves `public/` from the root). */
export const FONT_PUBLIC_PATH = '/fonts/InterVariable.woff2';
/** The weights the file's variable axis covers. */
export const FONT_WEIGHT_RANGE = [100, 900] as const;

/** The CSS variable the frame sets: the scale s of section 2. */
export const SCALE_VARIABLE = '--s';
/** The CSS variable the frame may set: f of R44, the device's base text size divided by 16 px. */
export const TEXT_SIZE_VARIABLE = '--f';
/** R44: f is held between these. */
export const TEXT_SIZE_FACTOR = { min: 1, max: 1.3 } as const;
/** The CSS variable the frame may set to shrink the hero numeral to fit a value of three characters (1 is full size). */
export const HERO_FIT_VARIABLE = '--hero-fit';
/** On iPhone the hero numeral does not go under this, CSS px. */
export const HERO_FLOOR_IPHONE_PX = 88;

/** Every piece of type carries one soft shadow: 1 px down, 14 px of blur, rgb(4, 6, 22) at 60%. */
export const TYPE_SHADOW = { downPx: 1, blurPx: 14, rgb: [4, 6, 22], share: 0.6 } as const;

/** Space between a value and its unit, CSS px in the reference frame; 1 px for "%". */
export const UNIT_GAP_PX = 3;
export const UNIT_GAP_PERCENT_PX = 1;

/**
 * The large value on a reading page (D49), one rule for the five pages, fitted
 * to the fifteen approved pictures together. Its figures are proportional, as
 * the pictures set them; every other figure stays tabular.
 * The letters are pulled together by this share of the size.
 */
export const READING_TRACKING_EM = { desktop: -0.035, ipad: -0.035, iphone: -0.035 } as const;
/** Space between the large value and its unit, CSS px in the reference frame; "%" keeps its 1 px. */
export const READING_UNIT_GAP_PX = { desktop: 8, ipad: 8, iphone: 5.5 } as const;

/** The legibility rule: every text block has at least this contrast against what is behind it. */
export const CONTRAST_FLOOR = 4.5;

/**
 * This folder's choice: the line height of a role for which section 8 gives
 * none, as a share of the size. Section 8 gives one only for the headline.
 */
export const LINE_HEIGHT_DEFAULT = 1.25;
/** This folder's choice: the hero numeral and the reading sit on a line of their own size. */
export const LINE_HEIGHT_NUMERAL = 1;
