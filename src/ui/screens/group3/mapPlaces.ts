// Where the type of the Map sits (kit/spec/SCREENS.md, section 4, screens 9
// to 12). Every number is CSS px of the reference frame of its layout,
// measured on the approved pictures (Desktop, iPad and iPhone 09 to 12)
// unless section 4 gives it.

import type { Group3Layout } from './places';

export type Layer = 'rain' | 'temperature' | 'wind' | 'cloud';

export interface MapPlaces {
  /** The title block: its left and top (section 4), and the tops of its two lines under that top. */
  title: { left: number; top: number; name: number; date: number };
  /** The layer row (section 4): the top of its words under the row's top, the gap between words, and the lit word's rule under the top of the type. */
  row: { left: number; top: number; word: number; gap: number; rule: number };
  /** The legend (section 4): the bar, and the top of its labels under the bar's top. */
  legend: { left: number; top: number; width: number; bar: number; labels: number };
  /**
   * The headline block. On Desktop and iPad its foot stands at the margin
   * (`top` is where that puts it in the reference frame); on iPhone it hangs
   * from top 124 and is 353 px wide. The tops of the stamp, the headline and
   * the line are under the block's top; on iPhone the line follows the
   * headline's last line by `afterHeadline`.
   */
  headline: { left: number; top: number; stamp: number; headline: number; line: number; width?: number; measure?: number; afterHeadline?: number };
  /** The time bar: the pill (section 4), then what stands in it, from the pill's own top left. */
  bar: {
    left: number; top: number; width: number; height: number;
    /** The round play button: its width and its distance from the pill's left edge. */
    play: number; playIn: number;
    /** Step 0 from the left edge, and step 24 from the right edge. */
    first: number; lastIn: number;
    /** The track: its top and its thickness. The knob is centred on it. */
    track: number; trackHeight: number; knob: number; halo: number;
    /** The ticks: their top, the height of a short one and of a labelled one, and where a tick's left edge stands from its step. */
    ticks: number; tick: number; tall: number; tickFrom: number;
    /** The top of the hour labels, and how many steps lie between two labels. */
    labels: number; every: number;
  };
}

export const MAP_PLACES: Record<Group3Layout, MapPlaces> = {
  desktop: {
    title: { left: 50, top: 50, name: -1.35, date: 28.65 },
    row: { left: 50, top: 116, word: 1.8, gap: 24, rule: 23.2 },
    legend: { left: 50, top: 158, width: 176, bar: 4, labels: 12.3 },
    headline: { left: 50, top: 661.4, stamp: 1, headline: 24.4, line: 62.25 },
    bar: { left: 540, top: 686, width: 818, height: 56, play: 36, playIn: 10, first: 70, lastIn: 36, track: 17.5, trackHeight: 3, knob: 14, halo: 20, ticks: 25, tick: 3, tall: 6, tickFrom: -1, labels: 34.8, every: 3 },
  },
  ipad: {
    title: { left: 44, top: 44, name: -1.25, date: 26.9 },
    row: { left: 44, top: 110, word: 1.8, gap: 24, rule: 23.2 },
    legend: { left: 44, top: 152, width: 176, bar: 4, labels: 12.3 },
    headline: { left: 44, top: 709.4, stamp: 1, headline: 24.4, line: 62.25 },
    bar: { left: 540, top: 734, width: 610, height: 56, play: 36, playIn: 10, first: 70, lastIn: 36, track: 17.5, trackHeight: 3, knob: 14, halo: 20, ticks: 25, tick: 3, tall: 6, tickFrom: -1, labels: 34.8, every: 3 },
  },
  iphone: {
    title: { left: 20, top: 60, name: 1.3, date: 28.4 },
    row: { left: 20, top: 676, word: 3.4, gap: 22, rule: 19.9 },
    legend: { left: 20, top: 232, width: 150, bar: 4, labels: 11.5 },
    headline: { left: 20, top: 124, stamp: 1.5, headline: 20.8, line: 77.4, width: 353, measure: 200, afterHeadline: 8.9 },
    bar: { left: 20, top: 714, width: 353, height: 52, play: 34, playIn: 9, first: 65, lastIn: 31.8, track: 17, trackHeight: 3, knob: 14, halo: 20, ticks: 24, tick: 3, tall: 6, tickFrom: 0, labels: 33.5, every: 6 },
  },
};

/**
 * The Short layout (SCREENS.md 2): the iPhone arrangement in a wide low frame, the time bar no wider than 353 px.
 * No picture shows it, so these are START numbers, in CSS px of the frame. The title block stands under the tab
 * pill (which is top centre there), the headline block under it in the left column; the layer row and the time
 * bar keep the iPhone's 38 px between their tops and stand on the frame's foot; the legend stands in the right
 * column under the search button.
 */
export const MAP_SHORT = { underPill: 56, headline: 52, barOverFoot: 0, rowOverBar: 38, legendUnderSearch: 56 } as const;

/**
 * The view's name and the headline are set a little tighter than their roles:
 * "United States" is 145 px wide on Desktop 09 against 148.5 at the `title`
 * role's own spacing, and "Storms over Atlanta." 249.5 px against 259.5.
 */
export const MAP_TITLE_TRACKING_EM = -0.012;
export const MAP_HEADLINE_TRACKING_EM = -0.019;

/** The steps of the time bar (section 4): one an hour, 0 (NOW) to 24. */
export const STEPS = 24;
/** One bar is four beats (kit/spec/MOTION.md, M4). */
export const BEATS_PER_BAR = 4;
/** R27: one hour step a beat up to step 24, a rest there, then back at four hours a beat. */
export const PLAY = { rest: 2, back: 6 } as const;

/**
 * The colour bars of the four legends, read from the pictures at the shares
 * of the bar's width given. Rain rises out of the glass into blue and violet;
 * temperature runs from cool blue through amber to red; wind and cloud are
 * white, thin at the left and whole at the right.
 */
export const LEGEND_BAR: Record<Layer, string> = {
  rain: 'linear-gradient(to right, rgb(150 176 255 / 0.38) 0%, rgb(150 176 255 / 0.47) 10%, rgb(150 176 255 / 0.67) 25%, rgb(140 172 243 / 0.92) 40%, rgb(149 176 255) 50%, rgb(162 169 255) 60%, rgb(178 157 254) 75%, rgb(204 187 253) 90%, rgb(224 213 254) 100%)',
  temperature: 'linear-gradient(to right, rgb(63 113 213) 0%, rgb(65 134 211) 10%, rgb(69 169 208) 25%, rgb(133 194 179) 40%, rgb(195 205 148) 50%, rgb(243 209 120) 60%, rgb(240 164 85) 75%, rgb(230 116 69) 90%, rgb(220 84 62) 100%)',
  wind: 'linear-gradient(to right, rgb(255 255 255 / 0.19) 0%, rgb(255 255 255 / 0.37) 25%, rgb(255 255 255 / 0.61) 50%, rgb(255 255 255 / 0.81) 75%, rgb(255 255 255 / 0.99) 100%)',
  cloud: 'linear-gradient(to right, rgb(255 255 255 / 0.19) 0%, rgb(255 255 255 / 0.37) 25%, rgb(255 255 255 / 0.61) 50%, rgb(255 255 255 / 0.81) 75%, rgb(255 255 255 / 0.99) 100%)',
};

/** The time bar's glass, its track by night and by day, and its ticks, read from Desktop 09. */
// The glass is the picture's own navy, top to bottom (the column of approved 09's bar at x 2400 of 2816, rows 1372 to
// 1483), at 0.84 so the sea still shows through it: on a lit sea a white glass at 0.1 left the hours under 3 to 1
// (fault 131; the lead's ruling C of Dec 6, 2026, 3:08 PM MT).
export const BAR_GLASS =
  'linear-gradient(to bottom, rgb(62 67 91 / 0.84) 5%, rgb(52 58 82 / 0.84) 14%, rgb(42 49 78 / 0.84) 29%, rgb(23 32 62 / 0.84) 43%, rgb(19 27 54 / 0.84) 50%, rgb(19 27 54 / 0.84) 64%, rgb(26 34 63 / 0.84) 79%, rgb(33 41 73 / 0.84) 100%)';
// The rim, read off the same picture: white at 0.17 down the sides, 0.67 along the top and 0.27 along the bottom, each
// one px. It is written into the one inset shadow of the bar (map.tsx, `inset 0 0 0 1px ${BAR_EDGE}`): the ring at
// 0.17, then the top's and the bottom's own line over it (0.17 + 0.6 of the rest = 0.67; 0.17 + 0.12 of the rest = 0.27).
export const BAR_EDGE = 'rgb(255 255 255 / 0.17), inset 0 1px 0 0 rgb(255 255 255 / 0.6), inset 0 -1px 0 0 rgb(255 255 255 / 0.12)';
export const PLAY_FACE = 'rgb(255 255 255 / 0.22)';
export const PLAY_EDGE = 'rgb(255 255 255 / 0.42)';
/**
 * The play control while the Map does not play (SCREENS.md 5, row `offline`): its face, edge and mark at this share
 * of themselves. RULED on a lab pair, Dec 12, 2026 (D673): at the bar's own measure of a thing that cannot be reached
 * (a dim tick over a tick, 0.4) the triangle and its ring sat near the bar's blue and read as absent; at 0.55 they
 * read as a control that is there and resting, on Desktop and on iPhone.
 */
export const PLAY_HELD_SHARE = 0.55;
export const TRACK_NIGHT = 'rgb(68 82 154)';
export const TRACK_DAY = 'rgb(219 173 123)';
/** How far, in steps, the track takes to turn from night to day at sunrise and back at sunset. */
export const TRACK_TURN = 0.9;
export const TICK = 'rgb(255 255 255 / 0.3)';
export const TICK_TALL = 'rgb(255 255 255 / 0.6)';
export const TICK_DIM = 'rgb(255 255 255 / 0.12)';
export const KNOB_HALO = 'rgb(255 255 255 / 0.32)';

/**
 * R22: the regions a view of 8 to 40 degrees is named for. Mountain West is
 * the box section 4 gives (31 to 45 north, 102 to 117 west); the other ten
 * are drawn round it so that every point falls in exactly one.
 */
export const REGION_LINES = { west: -117, plains: -102, river: -93, gulf: -88, east: -82, northwest: 42, mountainNorth: 45, mountainSouth: 31, plainsSplit: 40, lakes: 41.5, south: 36.5, northeast: 39.5 } as const;

/** R22: a view this wide or wider reads "United States"; one narrower than `state` reads the state's name. */
export const VIEW_WIDE = 40;
export const VIEW_STATE = 8;
