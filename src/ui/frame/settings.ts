// The frame's named settings. Where the kit gives a figure, its place is
// beside the name. Where it gives none, the name is marked "start" and the
// report lists it so the interface sheet can take it (D26).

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
export const ANCHOR_PLACES: readonly { id: string; name: string }[] = [
  { id: 'denver-co', name: 'Denver' },
  { id: 'atlanta-ga', name: 'Atlanta' },
  { id: 'phoenix-az', name: 'Phoenix' },
  { id: 'chicago-il', name: 'Chicago' },
  { id: 'new-york-ny', name: 'New York' },
  { id: 'seattle-wa', name: 'Seattle' },
  { id: 'miami-fl', name: 'Miami' },
  { id: 'dallas-tx', name: 'Dallas' },
  { id: 'los-angeles-ca', name: 'Los Angeles' },
  { id: 'san-francisco-ca', name: 'San Francisco' },
  { id: 'minneapolis-mn', name: 'Minneapolis' },
];
