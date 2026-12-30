// Every number the film's stand-ins use, each under a name. They are starting
// numbers (kit/sheets/stage.md, Q7, Q9, Q10, Q19): the lead rules on them after
// Preview 02. Lengths are in metres as the kit writes them (0.40 m, 0.55 m).

import { OPENING_BLUE } from '../motion/settings';

/** The film page, CSS px. The recorder gives it device scale 2, 1 or 0.5. */
import { MAP_LINE, REFERENCE_PAGE } from '../core/mapClearance';
export const FILM_PAGE = REFERENCE_PAGE;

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
/**
 * Shot 3: 50 mm. kit/spec/FILM.md, The film's own camera, starts from 0.40 m; at 0.40 m the phone's box is 97% of the
 * frame's height and its top edge met the frame's edge through the shot (round R4, the second critic). Chosen: 0.46 m,
 * the box 84% of the height at the cut and 87% after three bars of the slow push.
 */
export const HAND_LENS_MM = 50;
export const HAND_DISTANCE_M = 0.46;
/** The street: 35 mm, 2.5 m behind the walker (kit/spec/FILM.md). */
export const STREET_LENS_MM = 35;
export const STREET_DISTANCE_M = 2.5;
/** The slow push that keeps a held shot moving: 1% a bar (cut/SHOTS.md, chosen). */
export const DRIFT_PER_BAR = 0.01;

/** Shot 2: the phone comes up into the frame over this many beats from `home:phone`. Chosen. */
export const PHONE_RISE_BEATS = 2;
/** Shot 20: the hand lowers the phone from `return:hand` to `return:bow`. */
export const PHONE_LOWER_TO_CUE = 'return:bow';
/**
 * The end's framing (LAB, the lead's word of Dec 18, 2026, 10:32 AM MT, "improve the ending framing"; look only, not
 * passed; DECIDED by the film seat, a starting number): from `return:bow`, where the pane meets the frame, to the
 * last frame the frame closes on the cloud and its bow, the page growing about the frame's middle by `perBar` of its
 * size a bar (the desk's own slow push, CAMERA.desk.pushPerBar), its speed risen from rest by `swell` over
 * `easeBars`. Before, the 360 frames from 46.3 on were one framing that did not move. The kit's word for the end is
 * "the shot holds" (kit/spec/FILM.md, Part 9): 0 here is that hold again, to the bit.
 */
export const END_PUSH = { perBar: 0.02, easeBars: 1 } as const;

/**
 * LAB (D1922, Dec 14, 2026): how a phone page stands in the film frame. A page as tall as the frame is 249 px wide
 * of 960 and cannot be read at preview size, so where a phone page is what the shot shows it stands closer, about
 * 386 to 448 px wide of 960, and the frame's top and foot fall in gaps of the page, never through a row.
 * `rows`: the rows of iPhone Now as shares of the page's height (MEASURED on a still of frame 1400 at 1.8 times,
 * Dec 14, 2026): the place and the search button, the temperature and its readings, the condition, the line "Feels
 * like", the ring of hours with its labels, the week's row, the bar at the foot.
 * `now`: the ruled framing of iPhone Now, from over the temperature to under the whole ring (page shares 0.124 to
 * 0.769; the page is 386 px wide of 960; at 0.118 the top cut the foot of the date line and of the search button
 * by 3 px of 1080, SEEN on the still of frame 1302). `week`: the framing at the page's foot, from over the ring to under the
 * bar at the foot (0.321 to 0.99; 372 px), where the week's row is whole. `whole`: the page as tall as the frame.
 * `travel`: in the one phone shot of 4 bars (the ring of hours), the frame travels once from the ring to `week`,
 * eased at both ends: it starts `fromBeats` after `fromCue` (the bow is at rest there) and takes `beats`.
 */
/**
 * LOOK SWITCH (D1998, D2014; LAB, look-only, never the film's own): a look's numbers, given at build time as JSON in
 * VITE_FILM_LOOK. Not given (the default): every number is Preview 24's. Keys: `now`, `week`, `ring` (framings of
 * shots 2 and 3), `end` (the Now framing of the film's end, shot 20 and the last widening; not given: `now`), `side`,
 * `sidePage`, `drift`, `echo` (with `carry`: the pane's own outer strips carried to the frame's sides; `calm`: each
 * strip evened along its height over that share of the pane's height, so a thing of the page that stands in a strip,
 * such as a plate of the week's row, is not spread to the frame's side; with `cap` only the rows that stand paler
 * than their neighbourhood by more than that many steps of 255 are evened, the rest of the strip is as it was; `beyond`
 * (D2089, 4): each strip's first and last row carried past the pane's own rows to the frame's head and foot; `clear`
 * (D2092, 4 a): the rows of a strip that a plate of the week's row or a day's picture over it crosses, and that share
 * of its height more above and below, are left out of what is carried and filled from the clear rows about them),
 * `line` (D2024, 3: the kit's line of light at that strength wherever the pane's side is hard, with the still line of
 * the edge under it), `lineIn` (D2092, 4 b: with `line`, each of the pane's four sides carries the line only while it
 * stands inside the frame, at full strength from that many film px inside and at none on the frame's own edge).
 */
export const LOOK: { now?: { scale: number; centreY: number }; end?: { scale: number; centreY: number }; week?: { scale: number; centreY: number }; ring?: { scale: number; centreY: number }; side?: number; echo?: Partial<{ width: number; blur: number; strength: number; light: number; saturate: number; carry: number; rows: number; calm: number; cap: number; beyond: number; clear: number }>; drift?: number; sidePage?: number; line?: number; lineIn?: number } = JSON.parse((import.meta as unknown as { env?: Record<string, string | undefined> }).env?.VITE_FILM_LOOK || '{}');
export const PHONE_FRAMING = {
  rows: [[0.0746, 0.121], [0.1451, 0.2428], [0.2629, 0.287], [0.2963, 0.3107], [0.3369, 0.745], [0.773, 0.92], [0.92, 0.98]] as readonly (readonly [number, number])[],
  // LAB (D1989, 4 a to c; Dec 15, 2026): on Preview 23 the framing of 1.55 began at the temperature (the place name
  // was over the frame) and the frame's edges cut rows of type wherever the frame moved (frames 1870, 2074, 2092,
  // 6000, 6192). Both framings are now the whole page, as tall as the frame: from the place name to the bar at the
  // foot, the week's row whole, the ring's lowest hour far from the foot. The page is 249 px wide of 960. The one
  // close framing left is the ring's (RING_CLOSE, src/film/shots/hand.ts).
  now: (LOOK.now ?? { scale: 1, centreY: 0.5 }) as { scale: number; centreY: number },
  week: (LOOK.week ?? { scale: 1, centreY: 0.5 }) as { scale: number; centreY: number },
  /** The Now framing of the film's end (closeups' narrowing, the hold, the last widening): `now` unless a look gives its own. */
  end: (LOOK.end ?? LOOK.now ?? { scale: 1, centreY: 0.5 }) as { scale: number; centreY: number },
  whole: { scale: 1, centreY: 0.5 },
  travel: { fromCue: 'hand:bow', fromBeats: 2, beats: 6 },
} as const;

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
  /**
   * The colour the swelling icon fills the pane with: the app's own opening blue (`OPENING_BLUE` of src/motion/settings.ts,
   * kit/spec/SCREENS.md, R46: "the icon's deep blue fills the frame"), so the last frame of the swell and the app's first
   * frame are one colour and the join is no cut. It was a lighter blue of the film's own ('#1f4f8f'): READ on Preview 12,
   * frames 1096 and 1098, the pane fell from 31, 79, 143 to 12, 31, 74 on the join.
   */
  appBlue: `#${OPENING_BLUE.map((byte) => byte.toString(16).padStart(2, '0')).join('')}`,
  /**
   * Where the app's glass cloud stands on the app's first frame, as shares of the pane (middle and size; `x` and
   * `width` of the pane's width, `y` and `height` of its height). FITTED to a still of frame 1124 at 1920x1080 (the glass alone, its warm rim light left out; the
   * seven circles of GLASS_CLOUD, src/film/home/draw.ts), main 08267f0e, Dec 12, 2026; READ before on a still of frame
   * 1098 as 0.494, 0.508, 0.483, 0.135. The icon's cloud is brought there through the swell, so the cloud holds through the join.
   */
  appCloud: { x: 0.4943, y: 0.5103, width: 0.4909, height: 0.1402 },
  /**
   * The app's icon is the app's own picture (kit/spec/MOTION.md, 10: "The app's icon is the build's own render of
   * its glass cloud on the deep sky"): the picture of the app on the frame of this cue, where the glass cloud stands
   * alone on the opening's deep sky, taken once a page by the film's page and laid in the icon so that its cloud is
   * the icon's cloud. `on` false: the icon is the drawn one (the first form).
   */
  iconPicture: { on: true, cue: 'opens:arrive' },
  darkIcon: '#23272e',
  wallpaper: '#0c0e12',
  asleep: '#050506',
} as const;

/** A shot of an iPad page (was `tour:night`): the iPad's pane keeps its own shape and fills the frame's height. Stand-in (Q9). */
export const TOUR_IPAD_FILLS = 'height' as const;

/** The desk, stand-in boxes in film px (Q10): the monitor carries the app; the iPad and the phone are flat boxes until three panes are ruled. */
export const DESK = {
  room: '#07080b',
  // Round R4, fault 19 (Dec 5, 2026): the phone was 7% of the frame's width, the iPad touched the monitor's lower
  // left corner and the three sat in the upper two thirds. The phone is 10.4% wide now, the iPad stands 20 px clear
  // of the monitor, and the group spans 21% to 84% of the frame's height. Each box keeps its own frame's shape.
  // Round R4, fault 12 (the lead's ruling, Dec 5, 2026, 5:23 PM MT): the iPad at the approved key's size and gap. In
  // `references/approved/film/Weather App - Desk Scene - 2816x1584.png` the iPad's body is 23% of the frame's width and
  // stands 3.6% of it clear of the monitor, beside it, its foot on the desk. Here: the pane 436 wide (the body 442,
  // 23.0%), 69 px (3.6%) left of the monitor's body, its foot where it was (y 890). The monitor and the phone keep
  // their sizes (declined by the key) and their gap of 90 px; the three move 108 px right with the stand and the
  // glow so the group stands in the frame with 131 px left and 138 px right of it, and the slow push (to 1.12 by
  // `desk:dive`) cuts none of them. The monitor's centre is then 56% across the frame; the key's is 57%.
  monitor: { x: 648, y: 230, width: 840, height: 472.5 },
  ipad: { x: 134, y: 585.5, width: 436, height: 304.5 },
  iphone: { x: 1578, y: 470, width: 200, height: 433.6 },
} as const;

/**
 * The close views of the kinds, shots 8 to 19 (each starts and ends on a cut): drawn by the world's own close view,
 * at the film's size, not by enlarging the Desktop frame. The address words are `diag=closeup&ui=0` on Desktop in
 * capture (config/showcase.json, units, the still `closeup`; src/scenes/now/closeup.ts, D126: the showcase framing,
 * the camera alone comes nearer and what stands under the interface is left out). The film's own push of the shot
 * is laid over it. Not yet by this view: the end of the dive (frames 4389 to 4525) and the last shot's close part
 * and pull back (5760 to 5896), which join the Desktop frame without a cut and so need the app's camera to travel
 * between the two views; they stay on CLOSEUP below.
 */
export const CLOSE_VIEW_IN_THE_APP = true;
export const CLOSE_VIEW_WORDS = 'diag=closeup';

/** The close-ups: how large the desktop pane is drawn against the film frame, and the point of the pane held on the frame's centre. Stand-ins. */
export const CLOSEUP = { scale: 2.0, centre: { x: 0.5, y: 0.37 } } as const;
// Round R4, fault 21 (Dec 5, 2026): at 2.2 about 0.42 the frame showed the pane from 0.193 to 0.647 of its height and
// the main object, whose box on desktop Now stands from 0.167 to 0.507, was cut by the top edge. At 2.0 about 0.37 the
// frame shows 0.12 to 0.62: the object keeps about 9% of the frame above it at a shot's start and 6% after two bars of push.
/**
 * The most the app is drawn at, in drawn pixels across. The two close parts that join the Desktop frame (the end of
 * the dive, the last shot's close part and pull back) are the desktop frame enlarged by the film's layer, a stand-in
 * for the app's own camera: the pane grows to 2.08 times the film frame. Up to this many pixels the app is drawn at
 * the size it is shown, so nothing is enlarged at 960x540 or 1920x1080 (1920 x 2.08 = 3994); past it, at 3840x2160,
 * the pixels are enlarged, by 1.95 at the most. Until Dec 12, 2026 the cap was the film frame's own width, and both
 * close parts were the frame's pixels shown twice as large, stair-stepped on every edge.
 */
export const APP_PIXELS_MOST = 4096;
/**
 * How far a pane may pass the film frame and still be the frame's own pixels, enlarged by the film's layer: the slow
 * push of a close view (1.04 at the most). A push that slow moves by less than a pixel a frame, and a picture drawn
 * again at each size and put on whole pixels would step; the layer's enlargement moves evenly. Past this the pane
 * is in a fast move (the dive, the pull back) and is drawn at the size it is shown.
 */
export const PUSH_BY_THE_LAYER = 1.05;

/**
 * The pixel ratio the app is drawn at for a pane `paneHeight` film px high whose own frame is `frame` CSS px: the
 * size it is shown at, never enlarged past the cap, to three places. `frame` is the app's frame OF THE INSTANT: in a
 * size step the one the move gives, not the address's (Dec 11, 2026: the ratio was read from the address's height
 * while the pane was scaled by the move's, so through a size step the picture was resampled and went soft).
 */
export function appPixelRatio(devicePixelRatio: number, paneHeight: number, frame: { width: number; height: number }, whole = false): number {
  if (whole) {
    // A size step, where the frame is no whole number of px. The app lays its canvas on whole CSS px and cuts the
    // drawn pixels to a whole number (MEASURED Dec 11, 2026: 771.58 x 843.49 was laid 772 x 843 and drawn 1079 rows
    // at 1.2804 for a pane of 1080). The ratio is taken on the whole height, a quarter of a pixel over, so the drawn
    // rows are the pane's own count.
    const height = Math.max(1, Math.round(frame.height));
    return Math.min((devicePixelRatio * paneHeight + 0.25) / height, (devicePixelRatio * FILM_PAGE.width) / frame.width);
  }
  const shown = paneHeight / frame.height;
  const own = FILM_PAGE.width / frame.width;
  if (shown <= own * PUSH_BY_THE_LAYER) return Math.round(devicePixelRatio * Math.min(shown, own) * 1000) / 1000;
  return Math.round(Math.min(devicePixelRatio * shown, APP_PIXELS_MOST / frame.width) * 1000) / 1000;
}

/**
 * Where a pane is put so that each drawn pixel of the app falls on one pixel of the film: the scale across and down
 * that shows `drawn` (the canvas's own pixels) on `css` (its size on the page) one to one, and the corner on a whole
 * pixel about the same centre. Null when the plain scale is not that one within `SNAP_WITHIN` (the capped close-up,
 * shown enlarged on purpose), and the pane then stands as it was.
 */
export const SNAP_WITHIN = 0.01;
export function snappedPane(
  devicePixelRatio: number,
  pane: { x: number; y: number; width: number; height: number },
  scale: number,
  drawn: { width: number; height: number },
  css: { width: number; height: number },
): { x: number; y: number; scaleX: number; scaleY: number } | null {
  if (css.width <= 0 || css.height <= 0) return null;
  const scaleX = drawn.width / devicePixelRatio / css.width;
  const scaleY = drawn.height / devicePixelRatio / css.height;
  if (Math.abs(scaleX / scale - 1) > SNAP_WITHIN || Math.abs(scaleY / scale - 1) > SNAP_WITHIN) return null;
  const whole = (v: number) => Math.round(v * devicePixelRatio) / devicePixelRatio;
  return {
    x: whole(pane.x + pane.width / 2 - (drawn.width / devicePixelRatio) / 2),
    y: whole(pane.y + pane.height / 2 - (drawn.height / devicePixelRatio) / 2),
    scaleX,
    scaleY,
  };
}
/** `desk:dive`: the share of the dive (0 to 1) by which the monitor's pane fills the frame (`desk:glow3`). */
export const DIVE_FILLS_AT_CUE = 'desk:glow3';

/**
 * The real-data line (kit/spec/FILM.md, The real-data line): white, the app's type family, one line, still.
 * 48 px is the least the spec allows at 1920 by 1080.
 */
export const REAL_DATA_LINE = {
  sizePx: MAP_LINE.sizePx,
  colour: '#ffffff',
  family: "'Inter', system-ui, sans-serif",
  weight: 500,
  /**
   * Its place on the frame, as shares of the frame: the centre of the line. Measured on the Map at its national
   * view, desktop, Dec 5, 2026: the band of sky between the header (the layer names end at y 181, the legend at
   * x 308, the search field at y 128, of 1920 by 1080) and the country's far edge (y 286 at its nearest). The
   * line's box there is x 329 to 1591, y 216 to 276, and lies on no word, control, chip or legend of the Map.
   */
  centre: MAP_LINE.centre,
} as const;
/**
 * Which screen the shot `tour:map` is on. The spec's screen is `map`; `places` is the spec's fallback, used only
 * if no recorded day can play the Map when the film freezes. The lead's order on round R4's fault 1, Dec 5, 2026:
 * the shot is the Map.
 */
export const REAL_DATA_SCREEN: 'map' | 'places' = 'map';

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
  /** The act of sending: the send button is pressed for this many frames, the last of the hold (round R4, the second critic: the sending was not seen). */
  pressFrames: 12,
  /** Frames from sent to the first build step. */
  sendFrames: 20,
  /** The build screen: its steps, and frames a step. The same titles, in the same order, as PROMPT_SKILL.steps in tools/film.mjs. */
  steps: ['Planning the app', 'Building the weather', 'Recording the film'],
  framesPerStep: 36,
  /** Frames the finished build screen is held before the hard cut to frame 0 of the body. */
  tailFrames: 30,
  /** The page's sizes on 1920 by 1080: the field, its type, a step's type (round R4: the request and steps were small in the frame). */
  field: { x: 180, width: 1560, height: 160, typePx: 48 },
  stepPx: 44,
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
 * The capture-only address names (`opening`, `ui`, `ahead`, `touch`) are added to the app's address frame by frame
 * (src/film/names.ts). False until src/app/address.ts carries them: an address name the app does not know is the
 * app's to refuse, and the film is not to find that out on a whole run.
 */
export const ADDRESS_NAMES_IN_THE_APP = true;

/**
 * The interface's way back in the pull back (cut/CUES.md, `closeups:desktop`: "The interface arrives round the cloud
 * ... Fires form on now, desktop"). A stand-in for the app's own `form`: from the cue the film lets the app's interface
 * through over `beats` (the 2 beats `form` takes, kit/spec/MOTION.md, 9.1), eased; the app is not told. Before this
 * (Preview 03, Dec 5, 2026) the film only stopped giving `ui=0` on the cue and the whole interface stood at once on
 * frame 5897. The app's own way was run the same evening and not taken: with `opening=<beats>` from beat 4 the parts
 * arrive by `form`, but the opening holds the bow off again (it was shot on `closeups:bow`, 3 beats before) and the
 * place, the temperature and the empty pills stand at once on beat 4.
 *
 * Half a beat since Dec 11, 2026 (Preview 07, frames 5898 to 5930; the film seat's own decision). The app draws the
 * glass of its controls and its small icons on the canvas, and those stand whole from the cue: over 2 beats the tab
 * pill and the search field stood as two blank bars for about a second before their words. Over half a beat (17
 * frames) the words are in before the eye reads the bars as empty. Tried the same day and not taken: the frame drawn
 * twice, bare and whole, and crossed as one picture; a change of `ui` costs the app about 60 s a frame here.
 * The whole mend is the app's: the canvas's panels and icons carrying the share (`WorldPanel.phase`).
 */
/**
 * LAB, street-free (D1815, D1816): at the film's end the interface leaves over `leavesBeats` from `return:hand` by the
 * app's own `unform` (`ui=<share>`), down to `share` and no further. The week's plates on the water are the world's
 * and stay (measured Dec 14, 2026: they stand at `ui=0` and at `ui=0.001` alike). Starting numbers.
 */
export const BARE_WORLD = { share: 0.001, leavesBeats: 2 } as const;

/**
 * LAB (D1816, 4): the touch with no finger and no cursor. While the ring's point of light is carried, a soft glow
 * stands on it: `radius` in shares of the pane's width from rest to its most, `strength` its most, `edge` the share
 * of the carry over which it swells and goes, `taken` how much of it stands on the frame the point is taken (the cut
 * of `hand:close`), so the taking is marked on its beat. Film only. Starting numbers.
 */
// (BEAD_GLOW, the soft glow on the carried point, is gone with D1901, a: see TOUCH_RING.)
// D1851 (5), Dec 14, 2026: at 0.04 to 0.07 and 0.9 the glow was a blown white ball over the 10 PM seat that hid the
// moon's icon (frames 1532 to 1576 of Preview 20's recording). It is now a thin soft ring round the app's own point:
// `hollow` is the share of its radius that carries no light, so the film lays nothing on the point's own core nor on
// an icon the point passes. The white core seen with no film light on it (frames 1578 to 1650) is the app's own point.

/**
 * LAB (D1851, 5): the tap on the word NOW, with no finger and no cursor. One soft ring of light opens round the word
 * from the tap and is gone in `lasts` of the tap's run (the two beats from `hand:now` to `hand:bow`): `radius` in shares of the pane's width from the tap to its end, `strength` at
 * the tap, `hollow` the share of its radius that carries no light, so the word stays whole. Film only. Starting numbers.
 */
export const NOW_TAP = { radius: [0.04, 0.1], strength: 0.6, lasts: 0.5, colour: '255,244,214', hollow: 0.62, gather: { radius: [0.11, 0.056], strength: 0.42, beats: 1 } } as const;
// LAB (Preview 21's notes, Dec 14, 2026): frames 1577 to 1646, from the point's landing to the tap, were nearly one
// picture, so the tap came from nowhere. `gather`: over the last `beats` before the tap a ring of the same light closes
// on the word from `radius[0]` to `radius[1]` of the pane's width, from nothing to `strength`; the tap's ring then opens
// from where it closed. No finger, no cursor; the app is told of no touch until the tap.

/**
 * LAB (D1900, 3; the lead's D1901, a): the touch mark of the ring close. A hollow ring, not a light: a thin clear
 * line round nothing, drawn over the picture as it is (no screen blend, no glow), so it reads as a press and never
 * as a white ball. On `hand:close` it presses: from `pressFrom` to `radius` (shares of the pane's width) over
 * `pressBeats`; it is carried at `radius` on the app's own point; from `hand:turn` it lets go: out to `releaseTo`
 * and gone over `releaseBeats`. On NOW the same ring closes over NOW_TAP.gather and opens with NOW_TAP. `line` is
 * the line's width in shares of the pane's width, `fill` the share of the line's strength laid inside it (the app's
 * point and any icon inside the ring stay as the app draws them), `shade` a hairline of dark on the line's two
 * sides so it reads on a bright sky as well. Film only; the app's own white point is its owner's.
 */
export const TOUCH_RING = { radius: 0.034, pressFrom: 0.064, releaseTo: 0.07, pressBeats: 0.25, releaseBeats: 0.5, line: 0.0042, strength: 0.85, fill: 0.05, shade: 0.3, colour: '255,255,255' } as const;

/**
 * LAB (D1851, 3): the opening, bars 1 to 8, one move with no hold. `from` is frame 0: the Desktop frame `scale` times
 * the film frame, the share `centre` of it on the frame's middle (the cloud stands right of the middle, its right
 * lobes at the frame's edge). Bars 1 to 4 are the travel: the frame goes to `whole` (the cloud in the middle),
 * quickest at the cut and still moving into 5.1 (`settles`), while the scale only begins to fall. Bars 5 to 8 are
 * the pull back, from `whole.scale` to `to`, even: the same share every frame. The fall of bars 1 to 4 gathers so
 * that it meets that even pace on 5.1 with no step (the power is worked out from the three scales). `to` ends with
 * the frame's foot at 0.669 of the app's height: the week's plates begin at 0.689 (measured Dec 14, 2026 on frames
 * 824 to 1096 of Preview 20's recording), so no plate is ever in the frame; its top is then at 0.003, so 1.5 is as
 * wide as this frame goes. 2.08 is the most the Desktop frame is drawn at with no enlarging at 1920x1080
 * (APP_PIXELS_MOST). First drawn with one even fall over all 8 bars (stills of 50995166, Dec 14, 2026): bars 5 to
 * 8 then took the cloud from 0.56 to 0.47 of the frame's width only, too little to read as a pull back.
 */
export const OPENING = {
  from: { scale: 2.08, centre: { x: 0.335, y: 0.39 } },
  whole: { scale: 1.94, centre: { x: 0.478, y: 0.37 } },
  to: { scale: 1.5, centre: { x: 0.478, y: 0.336 } },
  settles: 1.25,
  /** The week's plates begin here, in shares of the Desktop frame's height; the frame's foot stays above it. */
  platesFrom: 0.689,
} as const;

/**
 * LAB (D1900, 1 and 2; D1907, 1): the opening by the app's OWN travelling close view (`diag=closeup&closeup=<share>`,
 * Q47), not by the Desktop frame enlarged. Frame 0 is share `from`: the close-up, the whole cloud inside the frame
 * with a margin on every side. Through bars 1 to 8 the app's camera itself goes back along its sight to share `to`:
 * the horizon and the water open under the cloud. `to` stops ABOVE the share at which the week's first plate begins
 * to form (`platesFrom`, MEASURED on stills, Dec 14, 2026: nothing at shares 0.42 and 0.39, the first warm flecks of an
 * icon at the frame's foot at 0.37 and 0.35, the first plate's pale shape at 0.31), so no plate, part of a plate or forming shape is in any
 * frame (the lead's D1907: the forming at ui=0 is flat pale shapes larger than at rest and has no place here).
 * `near`: on frame 0 the film's layer stands the app's frame `scale` times the film frame, the share `centre` of it
 * (the middle of the cloud's glass, MEASURED on the still of frame 0: the glass from 0.29 to 0.755 of the width and
 * 0.10 to 0.60 of the height) on the frame's middle, and lets go evenly with the app's travel, to the film frame
 * itself on the last frame. The two are one pull back that slows all the way to the cut on 9.1: its pace falls
 * evenly from `2 - slows` times the mean on frame 0 to `slows` times the mean on the last frame, so it never holds.
 * The lead on Preview 21: the enlarged frame ended at about three quarters of its first size and read as one nearly
 * held shot. The app is drawn at the size it is shown up to APP_PIXELS_MOST, so `near.scale` is no enlarging at
 * 960x540 or 1920x1080; at 3840x2160 it is (1.4 times on frame 0): a term of the final (D1907, 2).
 */
export const OPENING_VIEW = { inTheApp: true, from: 1, to: 0.4, platesFrom: 0.37, slows: 0.45, near: { scale: 1.5, centre: { x: 0.525, y: 0.35 } } } as const;

/**
 * LAB, PRODUCT FIRST (D3470 film, Dec 18, 2026; look only, not passed, never the film's own until the lead rules): the
 * film starts on the product. Frame 0 is a screen of the app with the forecast in the frame; no slow opening on the
 * cloud, no street and no iPhone pane alone in the frame anywhere in bars 1 to 24. The part names of
 * config/showcase.json (`film.parts`) and the nine fixed cues of kit/spec/FILM.md stand as they are and wait for the
 * kit's correction; what each part shows is new.
 * `screens`: the shots that are one screen of the app, held: the cue the shot starts on, the route and the size. A
 * desktop page is the whole film frame; an iPad page keeps its own shape, fills the frame's height and stands on
 * the frosted stage (as `tour:night` did). The shot of `tour:map` is not here: it is the real-data shot as before.
 * No screen is here twice, and Now is not here: Now is shown once, in the shot of `opens:arrive` (bars 9 to 16).
 * Places is not here: its Atlanta jar holds a standing bolt (the showcase's own place), and the film's first
 * lightning is `desk:strike` on 29.1.
 * `now`: the size of Now in bars 9 to 16. iPad: its layout has the ring of hours and the marks `data-touch="ring"`
 * and `data-touch="now"` (src/ui/screens/now/ring.tsx), so the hour that is carried is seen on the ring and the
 * film's touch mark rides the app's own point. The desktop layout has neither. The page is whole and as tall as the
 * frame for all 8 bars: the frame does not move, so no edge of the frame ever crosses a word or a sculpture.
 * (The first candidate, 429ee51f: desktop Now, with a push in to 1.4 times and an ease back. The moving frame cut the
 * temperature and words at its left edge, the tops of the week's icons stood at its foot, no touch mark was drawn
 * and the hours' list did not show the hour carried.)
 */
export const PRODUCT_FIRST = {
  on: true,
  screens: {
    'street:open': { route: 'week', size: 'desktop' },
    'street:rain': { route: 'tonight', size: 'ipad' },
    'home:phone': { route: 'humidity', size: 'desktop' },
    // FILM SHOWCASE R37 (Dec 30, 2026): 'home:glint' (Pressure) and 'sizes:desktop' (Wind) are no screens any more:
    // they are close-ups of one kind (EARLY_CLOSEUPS). No Wind or Pressure dial is in any frame of the film.
    // Preview 27, the lead's word of Dec 19, 2026, 8:31 AM MT: was 'desktop'. The desktop page's own framing cuts the
    // sun's reflection in the water at the page's foot (MEASURED on the stills of frames 2604 and 2740); the iPad
    // page shows it whole. The page's framing is the app's (src/scenes, not the film's) and is left as it is.
    'tour:sun': { route: 'sun', size: 'ipad' },
    'tour:moon': { route: 'moon', size: 'ipad' },
  } as Readonly<Record<string, { route: string; size: 'desktop' | 'ipad' }>>,
  now: { size: 'ipad' },
} as const;

/**
 * LAB (Preview 27, the lead's word of Dec 19, 2026, 8:31 AM MT, "remove the bare-blue interval in shot 5"; look only,
 * not passed; DECIDED by the film seat, starting numbers): where the app's first-launch opening stands on the first
 * frame of the shot of `opens:arrive`. The opening's first beats are the bare blue before the sky and the water swell
 * (src/motion/opening.ts); asked from beat 0 on the cut of 9.1, the frame after a whole screen was blue with a
 * temperature and a cloud (MEASURED on the stills of cec7bd82: bare at frame 1097, a faint horizon at 1140, 0.7 s
 * on, the ring and the week faint at 1180, 1.4 s on; this seat's "about 3 seconds" of Preview 27 was too long).
 * From `beat` the horizon, the ring and the week are already coming (MEASURED on the still of frame 1097, and on
 * the recorded frames 1100 to 1236: the picture changes from the first frame, evenly, with no step where it joins).
 * The opening then runs slow and evenly to its own beat `joins` on the film's
 * beat `joins` after the cue, and one to one from there: the weather still comes on `opens:rain` (10.1) and the bow
 * on `opens:bow` (11.1), as the cue sheet has them. `beat: 0` is the opening from its start again, to the bit.
 */
export const OPENING_STARTS = { beat: 2.5, joins: 4 } as const;

/**
 * LAB (Preview 27, the same word, "shot 21 crop and tornado top"; look only, not passed; DECIDED by the film seat, a
 * starting number): how far towards the close-up the app's own close view stands in the shot of a kind
 * (`closeup=<share>`, 1 the close-up, 0 the screen's own frame). A kind not here is the close-up itself, with no
 * name added, as before. The tornado's close-up cut the cloud's top at the frame's top (MEASURED on the stills of
 * frames 5488, 5552 and 5620), and so did 0.75 once the shot's push had grown (frames 5552 and 5620). At this share
 * the cloud, the funnel and the spray at its foot stand whole in the frame to the shot's last frame, the push
 * included: MEASURED on a still at 960x540 with the push of frame 5618, 16 px of sky over the cloud's top (9 px at
 * 0.65, 22 px at 0.55). The close-up's own framing is the app's (src/scenes/closeup.settings.ts, not the film's) and
 * is left as it is.
 */
/**
 * FILM SHOWCASE R37 (Dec 30, 2026, Brandon's notes relayed by /root at 11:21 AM MT: "removed the compasses completely and
 * show off best 3d models"): the shots that start on these cues hold one kind close, as the close-ups of bars 34 to 42
 * do, with the world's own close view and no interface. The kind is the cue's (`cut/cues.json`, kind): the hurricane on
 * `home:glint` (bars 7 and 8, was Pressure) and the tornado on `sizes:desktop` (bars 17 and 18, was Wind).
 */
export const EARLY_CLOSEUPS: readonly string[] = ['home:glint', 'sizes:desktop'];

export const CLOSE_VIEW_SHARE: Readonly<Record<string, number>> = { tornado: 0.6 };

export const INTERFACE_RETURNS = { cue: 'closeups:desktop', beats: 0.5 } as const;

/**
 * In the dive the interface leaves before the monitor's picture fills the frame: it is gone on the frame of this cue,
 * having left over these beats, by the app's own `unform` (`ui=<share>`). Until Dec 12, 2026 it stood whole to
 * `closeups:first`: for 102 frames the frame's edge cut through the words and the glass as the pane grew, and on the
 * cue it was gone between two frames. The cue sheet's "No interface from here" at `closeups:first` holds as before.
 */
export const INTERFACE_LEAVES = { cue: 'desk:glow3', beats: 1 } as const;

/**
 * True when the app's own `setMove` (src/app/main.tsx) carries its frame and its interface through a move, so
 * the film asks for a move with one call. False: the film first gives the app the address of the instant, then
 * asks for the move (three draws in a size move, two in a kind move). It is true on `agent/frame` from
 * `51d2d2a` (measured Dec 5, 2026: the same pictures either way); flip it with ADDRESS_NAMES_IN_THE_APP when
 * that branch is in main.
 */
export const SET_MOVE_CARRIES_THE_FRAME = false;

/**
 * The pixel ratio of a draw whose pixels are thrown away (src/film/main.ts, `drawApp`): inside a move the film asks
 * the app for the frame the move gives and gives it the instant's address before the draw that is the frame's
 * picture. A sixteenth of the pixels of a ratio of 1; the picture's own draw is at the pane's own ratio as before.
 */
export const FILM_SCOUT_RATIO = 0.25;

/** The hours the thumb carries the hour ring on from `hand:close` to `hand:turn` (kit/spec/FILM.md, part 4). */
export const HAND_HOURS = 1.3;
// LAB (the lead's word of Dec 18, 2026, 6:45 AM MT, for the product-first cut; look only, not passed): the point lands
// ON a whole hour, so the time read, the hour's seat under the light, its icon and its reading are one hour's. The
// capture's now is 7:42 PM (19.7); 1.3 hours on is 9:00 PM exactly (21), the first hour's seat past the 8:30 PM sunset,
// so the sky still travels through the sunset on the way, and the point stops on the 9 PM seat and never reaches the
// 10 PM moon (D1900). The app's own hand does the same when a finger lets go (src/motion/hand.ts: "the point settles on
// the nearest whole hour"); the film's scripted hand lands where it is told, so the film tells it a whole hour.
// Before, today 5:54 AM: 1.8, which rested at 9:30 PM (21.5), half way between two seats: the header's hour is the one
// nearest the light, a tie there, and it read "10:00 PM" with the light a half hour short of it (MEASURED on stills).
// Before that the kit's 3 (kit/spec/FILM.md, `hand:turn`; not edited): 10:42 PM (22.7), across the 10 PM moon.
// The other whole hours past sunset are 2.3 (10 PM) and 3.3 (11 PM); neither is under tests/film-shots.test.ts's 21.75.
// LAB (D2170, D2177), Dec 16, 2026 (no longer so, see above): Preview 25 was recorded with the kit's 3 hours (kit/spec/FILM.md, `hand:turn`), the
// lead's default while Brandon has not answered; the other landings (1.8, 2.3, 3.3) stay stills. The note below is
// why the lab stood at 1.8 before.
// LAB (D1900, 3; D1901, a), Dec 14, 2026: 3 hours from the capture's 7:42 PM took the point across the 10 PM moon near
// frame 1561 and rested it at 10:42 PM, hard by the 11 PM moon. 1.8 hours lands it at 9:30 PM, half way between the
// 9 PM and the 10 PM icons: it never reaches the 10 PM moon. The spec's 3 hours stand for main; this is the lab's.

/**
 * True: the app's `drawn` carries `setCues` and the film hands it the cue sheet's events once at ready
 * (src/film/events.ts, `cuesForTheApp`). On since Dec 5, 2026, 3:40 AM MT: the runtime keeper's `FilmCue` and
 * `setCues` are on main with the fourth join (`7dd998c`, the lead's word).
 */
export const EVENT_CUES_IN_THE_APP = true;

/**
 * True: the app's `drawn` carries `setHand` and the film hands it the hours of `hand:close` to `hand:now` once at
 * ready: the drag and the way back are then the app's own motion, and the film leaves `ahead=` out of the address
 * (the runtime reads the scripted hand first; the address's hours would only stand unread). On with the cues.
 */
export const HAND_SCRIPT_IN_THE_APP = true;

/**
 * The film's own camera at rest and on its moves: the starting numbers of kit/spec/FILM.md, The film's own camera
 * (kit/spec/MOTION.md, 12.14). A push is a share of the frame's size a bar.
 */
export const CAMERA = {
  desk: { lensMm: 35, distanceM: 1.6, pushPerBar: 0.02 },
  closeup: { lensMm: 85, distanceM: 0.1, pushPerBar: 0.04, runPushPerBeat: 0.02 },
} as const;

/** The home screen's own motion (kit/spec/MOTION.md, 10, The home screen). Stand-ins, on their cues. */
export const HOME_MOTION = {
  /** The glint across the app's icon, in beats, from `home:glint`. */
  glintBeats: 0.5,
  /** A slow sheen crosses the dark icons, this many icons a bar, from `home:wake`. */
  sheenIconsPerBar: 1,
  /** The press of the tap: the icon is this size at the deepest of it, and is whole again after `pressBeats`. */
  pressScale: 0.94,
  pressBeats: 0.25,
  /** As the icon swells the other icons slide away from it by this share of the pane's width, and are gone by `gone` of the swell. */
  slide: 0.6,
  gone: 0.6,
  /**
   * After the swell the icon, by then the pane's own blue with the cloud on it, stays over the app's first frames
   * and clears in this many beats: the app's place, date and degrees come up under it and the icon's cloud gives
   * way to the app's glass cloud where it stands. Dec 12, 2026: they stood whole at once on frame 1098, a cut.
   */
  clearBeats: 0.75,
  /**
   * The cloud's breath across the join: it is larger about its own middle by up to `breathSize` of its size, over
   * `breathBeats` beats, largest `breathLead` beats before `opens:arrive`: on that cue it is falling at its fastest,
   * so something still moves while the icon's growth comes to rest and before the app shows under it, and it is its
   * own size again as the app's cloud comes up. Dec 12, 2026: nothing moved for a quarter second, frames 1084 to 1100.
   */
  breathBeats: 1,
  breathLead: 0.25,
  breathSize: 0.08,
} as const;

/** The desk's room (kit/spec/MOTION.md, 10, The three devices on a desk). Stand-ins. */
export const DESK_ROOM = {
  /** The violet glow behind the monitor: it rises and falls by `swing`, once every `everyBars` bars, highest on the bar line. */
  // Dec 11, 2026: the key's glow lies low and wide behind the devices, on the line where the desk begins, bluer at
  // its heart (`core`); it was one round light of 760 px about the monitor's middle. The rise and fall are unchanged.
  // Dec 12, 2026: against the key the heart was dim and the desk under it nearly black (SEEN on a still of frame
  // 3400 beside `references/approved/film/Weather App - Desk Scene - 2816x1584.png`: the wall behind the stand
  // there is the room's brightest thing, strongest on the desk's far edge). The heart stands on that edge now and
  // is 0.72 strong (it was 0.36, 40 px above the edge); the desk's top and its far edge take more of it (`top`),
  // over a shorter reach (150 px, it was 190), so the desk is dark again before the picture's lower edge, as in the key.
  glow: { colour: '108,72,200', strength: 0.36, swing: 0.05, everyBars: 2, centre: { x: 1068, y: 700 }, radius: { x: 1150, y: 620 }, core: { colour: '112,118,234', strength: 0.72, centre: { x: 1068, y: 878 }, radius: { x: 820, y: 330 } } },
  /**
   * The light on the wall behind the devices: a strip of cool light low on the wall, as wide as the group, strongest
   * on the line where the desk begins. MEASURED on the key at 1920 px wide (Dec 12, 2026): beside the stand, on the
   * desk's line, the wall is 128,134,207 (ours was 76,80,154); 75 px up it is 82% of that, 215 px up 49%, 375 px up
   * 29%, 575 px up 14%; along the line, from the middle of the light, it is 95% at 280 px, 80% at 440 px, 65% at
   * 520 px, 20% at 760 px, 6% at 920 px; and the picture's corners are near black (7,9,16; ours were 16,14,28, so the round violet glow is 0.36 now, from
   * 0.44). `rise`: film px above the desk's far edge and the share there. `across`: film px to each side of the
   * glow's heart and the share there. It is carried by the camera with the desk, and so is the glow now (it stood
   * still on the page while the desk was pushed toward the camera).
   */
  wash: {
    colour: '132,138,214',
    strength: 0.96,
    rise: [[0, 1], [75, 0.82], [215, 0.49], [375, 0.29], [575, 0.14], [820, 0]] as readonly (readonly [number, number])[],
    across: [[240, 1], [360, 0.89], [440, 0.8], [520, 0.65], [640, 0.4], [760, 0.2], [840, 0.115], [920, 0.065], [1060, 0]] as readonly (readonly [number, number])[],
  },
  /** The desk's surface, in the film px of the desk at rest; it is carried by the camera like the devices. */
  surface: { x: -1920, y: 880, width: 5760, height: 1400 },
  surfaceColour: '#0b0d12',
  edgeColour: '#1a1e27',
  /** The monitor's stand: a neck from its lower edge to the desk and a foot on it, in the film px of the desk at rest. */
  // Dec 11, 2026 (order 277: the film's flat parts first): the neck is the key's broad slab, a quarter of the
  // monitor's width (it was a stick of 70 px), and the foot a plate a little wider than it. `colour` is the slab's
  // middle; `side` its two sides, turned from the glow behind it; `top` the plate's lit upper edge.
  // Dec 12, 2026, MEASURED on the key at 1920 px wide: the slab is one flat dark, 7,12,18 at its middle and 9,14,20
  // at its sides, against a wall of 84,88,145 beside it; its plate is hardly wider than the slab and its upper edge is
  // 14,20,33. Ours was 23,26,34 with darker sides (a tube, not a slab), on a plate 36 px wider with an edge of 33,37,49.
  // The key's plate lies on the desk, 23 px in front of its far edge (29 of ours); ours straddled that edge.
  // The plate is flush with the slab on the left and stands out on the right (the key is seen from a little left);
  // the slab stands down to the plate's lower edge behind it, so its mirror picture begins there: one dark pool.
  stand: { neck: { x: 964, y: 702, width: 208, height: 207 }, foot: { x: 964, y: 891, width: 218, height: 18 }, colour: '#080d13', side: '#090e14', top: '#131a2b' },
  /**
   * The devices' bodies round their panes, in the film px of the desk at rest (`references/approved/film/Weather App -
   * Desk Scene - 2816x1584.png`: a monitor with a thin dark bezel, an iPad and an iPhone with rounded bodies, each on
   * a small foot). `bezel`: the body's width round the pane. `corner`: the body's. `pane`: the pane's own corner.
   * `foot`: the foot under the body, as a share of the body's width, and its height. Drawn by the film's layer; the
   * panes keep their places and sizes.
   */
  bodies: {
    colour: '#06070a',
    /** The thin line of light on a body's edge, from the room. */
    edge: 'rgba(170,176,214,0.16)',
    /** The body's shadow on the desk and the wall behind it. */
    shadow: 'rgba(0,0,0,0.55)',
    monitor: { bezel: 9, corner: 9, pane: 0, foot: null },
    ipad: { bezel: 15, corner: 24, pane: 9, foot: { width: 0.34, height: 15 } },
    iphone: { bezel: 8, corner: 34, pane: 26, foot: { width: 0.62, height: 15 } },
  },
  /**
   * The devices' mirror picture in the desk's top (the key: a dark polished top in which each device is seen again,
   * faint and upside down). `strength`: the picture's share on the line where the thing stands; `reach`: how far
   * below that line it runs, in the film px of the desk at rest. The monitor's own picture would begin below the
   * desk seen at rest (its lower edge is 190 px above the line), so only its stand is seen.
   */
  // Dec 12, 2026: `soft`: the blur of the mirror pictures, in the film px of the desk at rest (they were sharp
  // enough to read the phone's tabs upside down; the key's top shows a smear of light).
  // Dec 12, 2026: the pictures run to the desk's front edge (`front`) and are still a third of their strength there
  // (reach 260, it was 170 with no edge; the key's are bright to the edge).
  // Dec 12, 2026, MEASURED on the key at 1920 px wide: near the desk's front edge the iPad's mirror picture is
  // 49,61,88, as bright as the lower part of its screen (53,61,86), and the phone's is 46,58,87; no icon or letter can
  // be read in either. Ours were a quarter of their screens there and their icons could be read. The pictures are 0.8
  // strong on the line now and still 0.5 on the front edge (reach 600: it was 0.42 and 260), and are blurred by 12 px
  // (it was 4).
  mirror: { strength: 0.8, reach: 600, soft: 12 },
  /**
   * The desk's front edge. MEASURED on the key at 1920 px wide (Dec 12, 2026): the top runs from y 792 to y 888, 96 px,
   * and is still lit at its front (28,38,63 where its far edge is 58,59,108); below it the picture is 4,4,4 within
   * 8 px. Our devices are 1.27 times the key's (monitor 924 px wide against 725), so the top is `depth` 122 film px
   * of the desk at rest; `colour` is what lies below it; `soft` the px over which the edge comes in. My line of
   * Dec 12 that the key shows no front edge was wrong: it shows this one.
   */
  front: { depth: 122, colour: '4,4,5', soft: 3 },
  /**
   * The desk's top lit by the glow behind the devices: a pool from its far edge toward the camera, `reach` film px
   * deep and `spread` to each side of the glow's heart at rest, in `colour` at `strength` times the glow, and the
   * far edge itself a line of the same light.
   */
  // Dec 12, 2026: reach 300 (it was 150): with the front edge the top is half lit there, as in the key, and dark below it.
  top: { colour: '104,108,226', strength: 0.75, reach: 300, spread: 1150, edge: 0.9 },
  /**
   * Each screen's light on the desk beneath it: a soft pool as wide as `reach` times the screen and `depth` of that
   * deep, in a flat colour for the kind on the screens (the app's own colours are not read by the film).
   */
  pools: {
    strength: 0.3,
    reach: 1.5,
    depth: 0.16,
    colours: { clear_night: [86, 110, 170], northern_lights: [80, 210, 160], thunderstorm: [120, 132, 176] } as Record<string, readonly [number, number, number]>,
  },
  /**
   * Lightning lights the room: whole on the frame of `desk:strike`, weaker on the three glows, each gone in `beats`.
   * The film's own light on its own room; the lightning itself is the app's event on the three screens.
   */
  // Dec 12, 2026: the light is round about the devices (`centre`, `radius`, film px of the desk at rest, carried by the
  // camera) and cooler (it was '214,224,255' at 0.3 over the whole picture, a grey veil to the corners).
  flash: { strikeCue: 'desk:strike', glowCues: ['desk:glow', 'desk:glow2', 'desk:glow3'], strike: 1, glow: 0.35, beats: 0.5, colour: '170,186,255', strength: 0.34, centre: { x: 1068, y: 640 }, radius: { x: 1250, y: 760 } },
} as const;

/** The frosted stage round the pane that changes size (kit/spec/MOTION.md, 10, The pane that changes size). A stand-in. */
export const STAGE = {
  /**
   * The frost: the street at dusk as a pane of frosted glass would pass it (Order 277, Dec 11: it was one flat
   * gradient). Over the dark base lie the shop light warm at the left and the right, the sky's blue above and the
   * wet ground's glow below, each a wide soft pool with no edge. The same picture lies over the street by degrees
   * as the camera goes into the phone (`frost-over-street`), so the two meet.
   */
  frost:
    'radial-gradient(ellipse 36% 48% at 9% 60%,rgba(216,146,78,0.26) 0%,rgba(216,146,78,0.1) 45%,rgba(216,146,78,0) 100%),' +
    'radial-gradient(ellipse 32% 44% at 93% 56%,rgba(224,160,92,0.22) 0%,rgba(224,160,92,0.08) 45%,rgba(224,160,92,0) 100%),' +
    'radial-gradient(ellipse 64% 46% at 54% 0%,rgba(58,86,164,0.36) 0%,rgba(58,86,164,0.14) 50%,rgba(58,86,164,0) 100%),' +
    'radial-gradient(ellipse 72% 34% at 50% 100%,rgba(132,92,64,0.2) 0%,rgba(132,92,64,0) 100%),' +
    'linear-gradient(160deg,#1b2430 0%,#141a23 55%,#10141b 100%)',
  /** The pane on the stage: a shadow under it and its own light round it, in film px (offset down, blur) and colours. */
  shadow: { down: 36, blur: 110, colour: 'rgba(0,0,0,0.55)' },
  halo: { blur: 150, colour: 'rgba(96,122,204,0.16)' },
  /** The pane's corner on each device, in the app's CSS px; it is gone where the pane meets the frame. */
  corner: { iphone: 47, ipad: 18, desktop: 10 },
  edge: 'rgba(255,255,255,0.14)',
  /**
   * LAB (D1989, 4 b and d; Dec 15, 2026): the pane has no hard edge on the stage. Its sides fall to the stage over
   * `side` film px (less where the frame's side is nearer: none where the pane meets the frame). Where the pane is
   * taller than the frame, its picture falls to the stage over `end` film px at the frame's top and foot (less where
   * the pane's own edge is nearer), so a row of type the frame passes over in a move fades and is not cut. With it
   * the pane's still line, its shadow, its own light, its round corners and the line of light round it are not
   * drawn. `endInTravel`: the fall at the frame's top and foot at the middle of the one move in which rows of the
   * page pass the frame's edges (the ease back from the ring, src/film/shots/hand.ts). 0 and 0: the hard edge with
   * its lines, as before.
   */
  feather: {
    side: (LOOK.side ?? 28) as number,
    end: 28,
    endInTravel: 150,
    /**
     * In a change of size the app itself carries its bar of pages out past the page's foot and in past its top (or
     * the other way), and the page's edge is the frame's: for those frames the frame's top and foot fall to the
     * stage over `endInStep` film px, so the bar goes into the stage and comes out of it and is not cut by an edge.
     * Each window is a cue and two counts of frames from it (measured Dec 15, 2026 on stills of every 2nd frame:
     * the bar passes an edge on frames 2090 to 2102, 5982 to 5996 and 6218 to 6226); the fall comes and goes over
     * `stepRamp` frames outside the window.
     */
    endInStep: 72,
    stepRamp: 12,
    steps: { sizes: ['sizes:phone', 31, 45], closeups: ['closeups:iphone', -52, -38], return: ['return:hand', 45, 57] },
  },
  /**
   * The echo of the app's colours in the frost (MOTION.md, 10: "a soft blurred echo of the app's colours, moving as
   * the app moves"). A first form, Dec 12, 2026: the app's own picture of the frame, taken `width` px wide, laid over
   * the whole stage (its rows keep their heights; its columns are spread to the frame's sides), blurred by `blur`
   * film px, at `light` of its brightness and `strength` over the frost. The stage was a still dark picture.
   */
  echo: { ...{ width: 64, blur: 70, strength: 0.85, light: 0.74, saturate: 1.2 }, ...(LOOK.echo ?? {}) },
  /** "A line of light runs round the pane's edge once per loop": one run of light, `share` of the way round, `width` film px wide, once round in `bars` bars. */
  line: { bars: 8, colour: '255,255,255', strength: 0.9, share: 0.14, width: 2.5 },
  /** "Slow drifts of light across the frost": one soft band, `width` of the frame wide to each side of its middle, across once in `bars` bars. */
  drift: { bars: 8, colour: '168,186,240', strength: (LOOK.drift ?? 0.07) as number, width: 0.4 },
} as const;

/**
 * Off, and no recording sets it (the lead, Dec 5, 2026, 4:34 PM MT; D256 b): the film stands on FILM's named fallback,
 * which has no walker and no hand; each touch is a ripple of light. The stand-in boxes below (a walker box, a hand
 * box, a thumb point) are drawn only with this on, and only Brandon brings the walker or the hand back.
 */
export const BODIES_SHOWN: boolean = false;

/**
 * The film's own bodies as stand-in boxes, behind `BODIES_SHOWN`: no words on them; their names stand in the frame's
 * state. Sizes of a person in metres; the hand's in shares of the phone's box.
 */
export const BODIES = {
  walker: {
    colour: '#14171c',
    edge: '#2b303a',
    shouldersM: 0.5,
    heightM: 1.75,
    headM: { width: 0.2, height: 0.25, neck: 0.05 },
    /** The camera's height, metres, and where the street runs to on the frame. */
    eyeM: 1.5,
    vanish: { x: 0.5, y: 0.5 },
    /** Part 1, over the walker's shoulder: 35 mm, the shoulder 0.9 m away, 0.42 m to the right. */
    street: { distanceM: 0.9, offsetM: 0.42 },
    /** The ring-out: the walker walks on from `return:bow`, from this far to this far by the last frame, 50 mm. */
    walksOn: { fromM: 1.2, toM: 9, offsetM: 0.45, vanish: { x: 0.62, y: 0.5 } },
  },
  hand: {
    colour: '#4a4f5a',
    edge: '#6a707c',
    /** The palm shows this share of the box's width at each side, from this share of its height down to this share under it. */
    palm: { side: 0.14, from: 0.5, under: 0.07 },
    arm: { left: 0.2, width: 0.95 },
    thumb: { rest: { x: 0.9, y: 0.8 }, radius: 0.1, colour: '#c9ced6', edge: '#ffffff' },
  },
} as const;
