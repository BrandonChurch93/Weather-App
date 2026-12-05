// The frame's named settings. Where the kit gives a figure, its place is
// beside the name. Where it gives none, the name is marked "start" and the
// report lists it so the interface sheet can take it (D26).

import { placeId } from '../../data/places';

/** The screen under Search is dimmed evenly to this share of its brightness on Desktop and iPad (SCREENS.md, screen 15; "a starting number", MOTION.md 7.6). */
export const SEARCH_DIM_BRIGHTNESS = 0.72;

/** iPhone Search stands on "a plain dark screen, no scene" (screen 15). START: the kit gives no colour and the picture iPhone 15 has not been measured; this is the page's own ground. */
export const SEARCH_PLAIN_DARK = '#0b1626';

/** The review menu is 320 px wide at the right edge on Desktop and iPad (SCREENS.md 10). */
export const REVIEW_PANEL_WIDTH_PX = 320;

/** START: the share of the frame's height the review sheet may take on iPhone before it scrolls. The kit says only "a sheet rising from the bottom". */
export const REVIEW_SHEET_MAX_SHARE = 0.6;

/** The presets of the review menu's time of day, minutes of the place's day (SCREENS.md 10). */
export const REVIEW_TIMES: readonly { name: string; minutes: number }[] = [
  { name: 'Dawn 05:32', minutes: 5 * 60 + 32 },
  { name: 'Noon 12:00', minutes: 12 * 60 },
  { name: 'Showcase moment 19:42', minutes: 19 * 60 + 42 },
  { name: 'Dusk 20:30', minutes: 20 * 60 + 30 },
  { name: 'Night 23:00', minutes: 23 * 60 },
];

/** The eleven anchor cities (kit/spec/DATA.md, the chips; D27 of the Planner), by the ids the address takes. */
const ANCHORS: readonly (readonly [name: string, state: string])[] = [
  ['Denver', 'CO'], ['Atlanta', 'GA'], ['Phoenix', 'AZ'], ['Chicago', 'IL'], ['New York', 'NY'], ['Seattle', 'WA'],
  ['Miami', 'FL'], ['Dallas', 'TX'], ['Los Angeles', 'CA'], ['San Francisco', 'CA'], ['Minneapolis', 'MN'],
];
/** The ids are the data module's own (`placeId` of src/data/places.ts): the data owns them. */
export const ANCHOR_PLACES: readonly { id: string; name: string }[] = ANCHORS.map(([name, state]) => ({ id: placeId(name, state), name }));

/**
 * START: the share of white laid over a glass panel that is a control while the pointer is on it or it is
 * pressed (D24: "a glass panel that is a control brightens only"). The kit gives no figure for the interface's
 * glass; MOTION 9.6's 15% is the rim of the world's medium objects.
 */
export const GLASS_HOVER_WHITE = 0.08;
/** D24: the share of white of a control of type while it is pressed. MEASURED from the ruling's own figure, 80%. */
export const PRESSED_WHITE = 0.8;

/**
 * The tab pill's lit inner pill travels from the old word to the new in this many beats from the move's start
 * (the lead's ruling D197, Dec 5, 2026: 1 beat, fast at first and slow to stop, as MOTION 6's underline).
 */
export const LIT_PILL_BEATS = 1;
/** The share of the lit pill's own beat (of the fade, under reduced motion) at which the lit word, white and heavier, turns from the old word to the new (D214). */
export const LIT_WORD_TURNS_AT = 0.5;

/**
 * Who draws a panel's glass (kit/03-METHOD.md part 15). `canvas`: the world's own drawer (src/world/panels/), the page
 * drawing type, hairlines and touch areas alone. `page`: the named fallback, the page's own fill, and the canvas is
 * handed no panel. Where the stand-in drawer draws the picture (no pipeline), the page fills whatever this says.
 */
export const PANELS_BY: 'canvas' | 'page' = 'canvas';
/** In capture, `diag=panels` shows the canvas's glass while the controls are still flagged a stand-in (the same name as the drawer's, src/world/panels/settings.ts; a test holds the two together). */
export const PANELS_VIEW = 'panels';
