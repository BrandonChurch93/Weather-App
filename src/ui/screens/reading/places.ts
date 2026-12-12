// Where the parts of a reading page sit (kit/spec/SCREENS.md, section 4,
// "The five reading pages share one layout"). Every number is CSS px of the
// reference frame of its layout; the Short and Glance layouts have no
// reference frame, so theirs are px of the frame itself.

import type { MarkLayout, MarkPlace } from './marks';

import type { LayoutName } from '../contract';

export interface ReadingPlaces {
  /** Left edge of the text block. */
  left: number;
  /** Top of the label row. */
  top: number;
  /** The glyph beside the label: its side, and the gap to the word. The glyph itself is the world's. */
  glyph: number;
  glyphGap: number;
  /** Tops of the rows of the block. */
  reading: number;
  /** The large value is moved left by this, so its first figure's ink meets the margin, as in all fifteen pictures. */
  hang: number;
  line: number;
  sentence: number;
  facts: number;
  /** Width of one fact, and how far its value sits under its label's own line. */
  fact: number;
  factGap: number;
  /** The hour chart; null where the layout has none. */
  chart: {
    /** Left edge of the first column and the distance from one column to the next. */
    x: number;
    step: number;
    /** Top of the values and of the hour labels, as SCREENS writes them. */
    values: number;
    labels: number;
    /** How far under those two the approved pictures set the lines of type: the values, then the labels. */
    drop: readonly [number, number];
    /** Top of the band the dots move in, and its height. */
    band: number;
    bandHeight: number;
    /** Which columns carry an hour label. */
    labelled: readonly number[];
    /** The edge of the frame the chart holds to. */
    from: 'top' | 'bottom';
  } | null;
}


/**
 * A value over a column of the hour chart: the second line's size, heavier and lighter than the role, as the pictures
 * have it (SCREENS 4 names the value and no role for it). MEASURED on Desktop 04, 05 and 06: 13 px, weight 600, 86%
 * white, the first column full white; at the second line's own 500 and 74% the numbers carried a fifth less ink.
 */
export const CHART_VALUE = { weight: 600, white: 0.86 } as const;
/** Columns of an hour chart: NOW and the seven whole hours after the nearest one. */
export const CHART_COLUMNS = 8;
/** The band a chart's dots move in: 25 px (SCREENS 4), and what the approved pictures leave of it on iPad and iPhone. */
export const DOT_BAND = 25;
export const DOT_BAND_IPAD = 17;
export const DOT_BAND_IPHONE = 19;
/** The side of a dot, and of the lit one. */
export const DOT = 8;
export const DOT_LIT = 10;
const ALL = [0, 1, 2, 3, 4, 5, 6, 7] as const;
const EVERY_OTHER = [0, 2, 4, 6] as const;

/** The Short layout: a left column 300 px wide at the iPhone sizes, under the top controls. */
export const SHORT_COLUMN = 300;
export const SHORT_TOP = 68;
/**
 * Short keeps its hour chart wherever the chart's foot (its hour labels and their 17 px line) stands this far over
 * the row of pages, which lies along the frame's foot. MEASURED by the numbers of this file and of the controls:
 * the foot is at y 315, the row's top at H - 30.2, so a frame 354 px high or more keeps it (a phone on its side at
 * 667 x 375 and 852 x 393, Desktop at 200% zoom at 704 x 396) and a lower one leaves it out whole.
 */
export const SHORT_CHART_CLEAR = 8;
/** Under the chart's hour labels: the line of their type, as the chart's own box states it. */
export const CHART_LABEL_LINE = 17;

/**
 * The share of a layout's `hang` the large value takes by its first figure: a figure with less empty space on its
 * left hangs less. MEASURED on the fifteen pictures 04 to 08: "9", "29.92" and "8:30" hang 2.4 px on Desktop and
 * iPad and 1.8 px on iPhone (the whole hang); "71" hangs 1.5 and 1.1 px; "16" hangs 1.8 and 1.4 px.
 */
export const HANG_SHARE: Readonly<{ [figure: string]: number }> = { '7': 0.625, '1': 0.75 };

/** The hang of a large value that reads `text`, as a share of the layout's `hang`. */
export function hangShare(text: string): number {
  return HANG_SHARE[text.charAt(0)] ?? 1;
}

export const READING_PLACES: Record<LayoutName, ReadingPlaces> = {
  desktop: {
    left: 50, top: 124, glyph: 20, glyphGap: 4, reading: 156, hang: 2.4, line: 225, sentence: 260, facts: 310, fact: 130, factGap: 1.5,
    chart: { x: 42, step: 52, values: 384, labels: 452, drop: [1, 0], band: 414, bandHeight: DOT_BAND, labelled: ALL, from: 'top' },
  },
  ipad: {
    left: 44, top: 118, glyph: 20, glyphGap: 4, reading: 150, hang: 2.4, line: 219, sentence: 254, facts: 300, fact: 130, factGap: 1.5,
    chart: { x: 36, step: 52, values: 364, labels: 420, drop: [1, 0], band: 392, bandHeight: DOT_BAND_IPAD, labelled: ALL, from: 'top' },
  },
  iphone: {
    left: 20, top: 120, glyph: 18, glyphGap: 4.4, reading: 146, hang: 1.8, line: 197, sentence: 227, facts: 264, fact: 118, factGap: 0.5,
    chart: { x: 15, step: 45.6, values: 648, labels: 706, drop: [0, 1], band: 675, bandHeight: DOT_BAND_IPHONE, labelled: EVERY_OTHER, from: 'bottom' },
  },
  short: {
    left: 0, top: SHORT_TOP, glyph: 18, glyphGap: 4.4, reading: SHORT_TOP + 22, hang: 2, line: SHORT_TOP + 72, sentence: SHORT_TOP + 96, facts: SHORT_TOP + 126, fact: SHORT_COLUMN / 3, factGap: 0.5,
    chart: { x: -5, step: SHORT_COLUMN / CHART_COLUMNS, values: SHORT_TOP + 172, labels: SHORT_TOP + 230, drop: [0, 1], band: SHORT_TOP + 198, bandHeight: DOT_BAND_IPHONE, labelled: EVERY_OTHER, from: 'top' },
  },
  glance: {
    left: 0, top: 0, glyph: 18, glyphGap: 4.4, reading: 24, hang: 2, line: 0, sentence: 0, facts: 0, fact: 0, factGap: 0, chart: null,
  },
};

/**
 * The instrument marks (section 4, "Marks"), each measured on the approved
 * picture of its screen and layout as the ink of the word against the box of
 * `camera.screens.<screen>.<layout>` in the config. `centre` is the middle of
 * that box; a foot is its bottom corner. The ring and the dial stand a little
 * turned on Desktop and iPad, so west sits lower than east there. The side
 * marks were measured again at full size on Desktop, iPad and iPhone 04 and 06
 * as the ink's near edge: the left marks stood 1.0 to 1.5 px left of the
 * pictures' and the right marks 0.7 to 0.9 px right, and now stand on them.
 */
export const WIND_MARKS: Record<MarkLayout, Record<'north' | 'east' | 'south' | 'west', MarkPlace>> = {
  desktop: {
    north: { from: 'centre', dx: -16.5, dy: -302, edge: 'centre' },
    east: { from: 'centre', dx: 280.1, dy: -3, edge: 'left' },
    south: { from: 'centre', dx: -20, dy: 303, edge: 'centre' },
    west: { from: 'centre', dx: -271.5, dy: 14, edge: 'right' },
  },
  ipad: {
    north: { from: 'centre', dx: -19, dy: -307.2, edge: 'centre' },
    east: { from: 'centre', dx: 282.3, dy: -4.1, edge: 'left' },
    south: { from: 'centre', dx: -22.5, dy: 306, edge: 'centre' },
    west: { from: 'centre', dx: -277.7, dy: 13, edge: 'right' },
  },
  iphone: {
    north: { from: 'centre', dx: 2.2, dy: -137, edge: 'centre' },
    east: { from: 'centre', dx: 131.7, dy: 0.5, edge: 'left' },
    south: { from: 'centre', dx: 1.5, dy: 137, edge: 'centre' },
    west: { from: 'centre', dx: -136.2, dy: 0.5, edge: 'right' },
  },
};

export const PRESSURE_MARKS: Record<MarkLayout, Record<'low' | 'high', MarkPlace>> = {
  desktop: { low: { from: 'centre', dx: -271.5, dy: 10, edge: 'right' }, high: { from: 'centre', dx: 279.6, dy: -3, edge: 'left' } },
  ipad: { low: { from: 'centre', dx: -277.7, dy: 8.5, edge: 'right' }, high: { from: 'centre', dx: 281.8, dy: -5, edge: 'left' } },
  iphone: { low: { from: 'centre', dx: -129.7, dy: 0, edge: 'right' }, high: { from: 'centre', dx: 131.7, dy: 0, edge: 'left' } },
};

export const SUN_MARKS: Record<MarkLayout, Record<'rise' | 'set', MarkPlace>> = {
  desktop: { rise: { from: 'left foot', dx: 20, dy: 25, edge: 'centre' }, set: { from: 'right foot', dx: -25, dy: 25, edge: 'centre' } },
  ipad: { rise: { from: 'left foot', dx: 20, dy: 25.5, edge: 'centre' }, set: { from: 'right foot', dx: -23.5, dy: 25.5, edge: 'centre' } },
  iphone: { rise: { from: 'left foot', dx: 11, dy: 22, edge: 'centre' }, set: { from: 'right foot', dx: -14, dy: 22, edge: 'centre' } },
};
