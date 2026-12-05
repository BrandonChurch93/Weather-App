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
/** The gap before a small unit after its number, px of the reference frame: 3 on the Desktop and iPad pictures, 2 on the iPhone pictures (iPhone 01, 04 to 08, 13, 14). */
export const UNIT_GAP_PX = { desktop: 3, ipad: 3, iphone: 2 } as const;
export const UNIT_GAP_PERCENT_PX = 1;

/**
 * The large value on a reading page (D49), one rule for the five pages, fitted
 * to the fifteen approved pictures together. Its figures are proportional, as
 * the pictures set them; every other figure stays tabular.
 * The letters are pulled together by this share of the size.
 */
export const READING_TRACKING_EM = { desktop: -0.035, ipad: -0.035, iphone: -0.035 } as const;
/**
 * The weight of the unit beside the large value. SCREENS 8 gives the reading 300 and its unit a size and a share of
 * white; the pictures set the unit heavier than the number. MEASURED on Desktop 04 to 08: "mph", "%", "in" and "PM"
 * at weight 420; at 300 they carried 22 to 27% less ink than the pictures'.
 */
export const READING_UNIT_WEIGHT = 420;
/** Space between the large value and its unit, CSS px in the reference frame; "%" keeps its 1 px. */
export const READING_UNIT_GAP_PX = { desktop: 8, ipad: 8, iphone: 5.5 } as const;

/**
 * Letters pulled together where SCREENS 8 names no spacing and the approved pictures have one (the pictures win on
 * look). A share of the size, the same on Desktop, iPad and iPhone. MEASURED on the sixteen Desktop pictures against
 * the app at one address and frame: without them "Denver, Colorado" on Desktop 01 runs 4.6 px wider than the
 * picture's, "Light rain" 5.0 px, "This week" on Desktop 03 4.5 px (the headline role), "Storms over Atlanta." on Desktop 16 5.7 px,
 * a written sentence 1.2 to 2.3 px. The hero numeral and the labels keep the spacing SCREENS 8 gives them.
 */
export const PICTURE_TRACKING_EM = { headline: -0.018, title: -0.012, condition: -0.018, value: -0.006, sentence: -0.004, body: -0.003 } as const;
/** The temperature in a Places cell (Desktop 16, iPad 16, iPhone 16): the title's size at weight 400, pulled together by this share. */
export const PLACES_TEMP_TRACKING_EM = -0.02;

/** The legibility rule: every text block has at least this contrast against what is behind it. */
export const CONTRAST_FLOOR = 4.5;

/**
 * This folder's choice: the line height of a role for which section 8 gives
 * none, as a share of the size. Section 8 gives one only for the headline.
 */
export const LINE_HEIGHT_DEFAULT = 1.25;
/** This folder's choice: the hero numeral and the reading sit on a line of their own size. */
export const LINE_HEIGHT_NUMERAL = 1;

/**
 * Decision D74 (the eases of D24). A class that sets a share of white writes
 * it as this property and reads its colour by `whiteColour()` of css.ts.
 */
export const TYPE_WHITE_VARIABLE = '--type-white';
/**
 * The two properties a control sets on itself for the type inside it: the
 * share of white its look goes to, and how far it has gone, 0 to 1, drawn
 * from motion time each frame. They are the frame's; unset, type keeps its
 * own share.
 */
export const LOOK_WHITE_VARIABLE = '--look-white';
export const LOOK_VARIABLE = '--look';
