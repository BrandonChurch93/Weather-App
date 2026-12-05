// Where the parts of a reading page sit (kit/spec/SCREENS.md, section 4,
// "The five reading pages share one layout"). Every number is CSS px of the
// reference frame of its layout; the Short and Glance layouts have no
// reference frame, so theirs are px of the frame itself.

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
/** The least frame height at which the Short layout keeps its hour chart. */
export const SHORT_CHART_LEAST = 400;

export const READING_PLACES: Record<LayoutName, ReadingPlaces> = {
  desktop: {
    left: 50, top: 124, glyph: 20, glyphGap: 4, reading: 156, hang: 2.5, line: 225, sentence: 260, facts: 310, fact: 130, factGap: 1.5,
    chart: { x: 42, step: 52, values: 384, labels: 452, drop: [1, 0], band: 414, bandHeight: DOT_BAND, labelled: ALL, from: 'top' },
  },
  ipad: {
    left: 44, top: 118, glyph: 20, glyphGap: 4, reading: 150, hang: 2.5, line: 219, sentence: 254, facts: 300, fact: 130, factGap: 1.5,
    chart: { x: 36, step: 52, values: 364, labels: 420, drop: [1, 0], band: 392, bandHeight: DOT_BAND_IPAD, labelled: ALL, from: 'top' },
  },
  iphone: {
    left: 20, top: 120, glyph: 18, glyphGap: 4, reading: 146, hang: 2, line: 197, sentence: 227, facts: 264, fact: 118, factGap: 0.5,
    chart: { x: 15, step: 45.6, values: 648, labels: 706, drop: [0, 1], band: 675, bandHeight: DOT_BAND_IPHONE, labelled: EVERY_OTHER, from: 'bottom' },
  },
  short: {
    left: 0, top: SHORT_TOP, glyph: 18, glyphGap: 4, reading: SHORT_TOP + 22, hang: 2, line: SHORT_TOP + 72, sentence: SHORT_TOP + 96, facts: SHORT_TOP + 126, fact: SHORT_COLUMN / 3, factGap: 0.5,
    chart: { x: -5, step: SHORT_COLUMN / CHART_COLUMNS, values: SHORT_TOP + 172, labels: SHORT_TOP + 230, drop: [0, 1], band: SHORT_TOP + 198, bandHeight: DOT_BAND_IPHONE, labelled: EVERY_OTHER, from: 'top' },
  },
  glance: {
    left: 0, top: 0, glyph: 18, glyphGap: 4, reading: 24, hang: 2, line: 0, sentence: 0, facts: 0, fact: 0, factGap: 0, chart: null,
  },
};
