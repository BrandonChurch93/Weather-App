// Every number the film's stand-ins use, each under a name. They are starting
// numbers (kit/sheets/stage.md, Q7, Q9, Q10, Q19): the lead rules on them after
// Preview 02. Lengths are in metres as the kit writes them (0.40 m, 0.55 m).

/** The film page, CSS px. The recorder gives it device scale 2, 1 or 0.5. */
export const FILM_PAGE = { width: 1920, height: 1080 } as const;

/** The app's three frames, CSS px. Equal to `sizes` in config/showcase.json (tests/film-shots.test.ts). */
export const APP_FRAMES = {
  desktop: { width: 1408, height: 792 },
  ipad: { width: 1194, height: 834 },
  iphone: { width: 393, height: 852 },
} as const;
export type AppFrameName = keyof typeof APP_FRAMES;

/** The film frame's height on a 36 mm wide, 16:9 frame, in mm: lenses are named in 35 mm terms. */
export const FILM_GATE_HEIGHT_MM = 20.25;

/** Stand-in: the height of the phone's pane, in metres (a pane of 393 by 852 on a 6.1 inch screen). */
export const PHONE_PANE_HEIGHT_M = 0.1466;
/** Stand-in: how much taller and wider than its pane the phone's box is. */
export const PHONE_BODY_MARGIN = 0.035;

/** Shot 2: 50 mm, 0.55 m from the phone (cut/SHOTS.md, chosen). */
export const HOME_LENS_MM = 50;
export const HOME_DISTANCE_M = 0.55;
/** Shot 3: 50 mm, 0.40 m from the phone (kit/spec/FILM.md, The film's own camera). */
export const HAND_LENS_MM = 50;
export const HAND_DISTANCE_M = 0.4;
/** The street: 35 mm, 2.5 m behind the walker (kit/spec/FILM.md). */
export const STREET_LENS_MM = 35;
export const STREET_DISTANCE_M = 2.5;
/** The slow push that keeps a held shot moving: 1% a bar (cut/SHOTS.md, chosen). */
export const DRIFT_PER_BAR = 0.01;

/** Shot 2: the phone comes up into the frame over this many beats from `home:phone`. Chosen. */
export const PHONE_RISE_BEATS = 2;
/** Shot 20: the hand lowers the phone from `return:hand` to `return:bow`. */
export const PHONE_LOWER_TO_CUE = 'return:bow';

/** Stand-in home screen: a grid of dark icons on the pane, one of them in colour. Pane units (CSS px of the iPhone frame). */
export const HOME_SCREEN = {
  columns: 4,
  rows: 6,
  iconSize: 64,
  left: 27,
  top: 96,
  gapX: 27.67,
  gapY: 38,
  /** The app's icon: column and row from 0. */
  appIcon: { column: 1, row: 2 },
  /** The colour the swelling icon fills the pane with: the app's deep blue, a stand-in value. */
  appBlue: '#1f4f8f',
  darkIcon: '#23272e',
  wallpaper: '#0c0e12',
  asleep: '#050506',
} as const;

/** `tour:night`: the iPad's pane keeps its own shape and fills the frame's height. Stand-in (Q9). */
export const TOUR_IPAD_FILLS = 'height' as const;

/** The desk, stand-in boxes in film px (Q10): the monitor carries the app; the iPad and the phone are flat boxes until three panes are ruled. */
export const DESK = {
  room: '#07080b',
  monitor: { x: 520, y: 150, width: 880, height: 495 },
  ipad: { x: 150, y: 640, width: 372, height: 260 },
  iphone: { x: 1500, y: 610, width: 138, height: 299 },
} as const;

/** The close-ups: how large the desktop pane is drawn against the film frame, and the point of the pane held on the frame's centre. Stand-ins. */
export const CLOSEUP = { scale: 2.2, centre: { x: 0.5, y: 0.42 } } as const;
/**
 * The most the app is drawn at, as a share of the film frame's width in drawn pixels. The close-ups today are the
 * desktop frame enlarged by the film's layer, a stand-in for the app's own camera; past this cap they are enlarged pixels.
 */
export const APP_PIXELS_CAP = 1;
/** `desk:dive`: the share of the dive (0 to 1) by which the monitor's pane fills the frame (`desk:glow3`). */
export const DIVE_FILLS_AT_CUE = 'desk:glow3';

/**
 * The real-data line (kit/spec/FILM.md, The real-data line): white, the app's type family, one line, still.
 * 48 px is the least the spec allows at 1920 by 1080.
 */
export const REAL_DATA_LINE = {
  sizePx: 48,
  colour: '#ffffff',
  family: "'Inter', system-ui, sans-serif",
  weight: 500,
  /** Its place on the frame, as shares of the frame: the centre of the line. A stand-in until the Map's quietest region can be measured. */
  centre: { x: 0.5, y: 0.86 },
} as const;
/**
 * Which screen plays the recorded day. The spec's screen is `map`; until the Map can play a recorded day
 * the spec's fallback is the Places screen on a recorded day. Change this one word when the Map can.
 */
export const REAL_DATA_SCREEN: 'map' | 'places' = 'places';

/** The prompt opening, Part 0, With Prompt cut only (kit/03-METHOD.md, The prompt opening). Frames at the film's 60 a second. */
export const PROMPT = {
  /** Frames before the first character. */
  leadFrames: 30,
  /** Frames a character: 4 is 15 characters a second. */
  framesPerCharacter: 4,
  /** The ellipsis characters are typed slower, as a pause in the sentence. */
  framesPerEllipsis: 14,
  /** Frames the whole text is held before it is sent. */
  holdFrames: 45,
  /** Frames from sent to the first build step. */
  sendFrames: 20,
  /** The build screen: its steps, and frames a step. The same titles, in the same order, as PROMPT_SKILL.steps in tools/film.mjs. */
  steps: ['Planning the app', 'Building the weather', 'Recording the film'],
  framesPerStep: 36,
  /** Frames the finished build screen is held before the hard cut to frame 0 of the body. */
  tailFrames: 30,
  background: '#0e0f10',
  ink: '#e8e8e6',
  quiet: '#8b8d90',
  /** The fallback page names no typeface file: the system's own. The skill's typeface is never committed. */
  family: 'system-ui, sans-serif',
} as const;

/** The cuts (kit/spec/FILM.md, The opening of both cuts). */
export const CUTS = ['With Prompt', 'Without Prompt'] as const;
export type CutName = (typeof CUTS)[number];

/**
 * The film's six moves run through the app's own `setMove` when the app carries it (the lead's ruling 3, Dec 5, 2026).
 * False: the film draws as before it existed, whatever the app carries.
 */
export const MOVES_THROUGH_THE_APP = true;

/**
 * The capture-only address names (`opening`, `ui`, `ahead`, `touch`) are added to the app's address frame by frame
 * (src/film/names.ts). False until src/app/address.ts carries them: an address name the app does not know is the
 * app's to refuse, and the film is not to find that out on a whole run.
 */
export const ADDRESS_NAMES_IN_THE_APP = false;
