// The week row as the layout places it (O26): the day columns' centres, the row the platforms stand on and one
// platform's width, in CSS px of the frame, from the frame alone. The page lays the seven day words on these
// columns (src/ui/screens/now) and the stage stands the world's platforms on them (`WorldFormat.week`), so the two
// cannot part on a frame that is not a reference frame: inside a size step, on a window of any width.

import { IPAD_DAY_NUDGE } from '../screens/now/ipad';
import type { FrameLayout } from '../layout/layout';

/** The seam's word (`WorldFormat.week`), CSS px of the frame. */
export interface WeekSeen {
  /** The middle of each day's column, in day order, as many as the layout's row has. */
  xs: number[];
  /** The row of the platforms' top faces at their middles (the row the pictures show a platform's face on). */
  y: number;
  /** One platform's width. */
  widthPx: number;
  /**
   * True on a short phone whose week row has lost its platform icons (kit/spec/SCREENS.md R03, the third step of a short
   * phone: week band 60 px, `PhoneBands.weekIcons` false): the row is its words alone and the stage stands no platform.
   */
  bare?: boolean;
}

/** The platforms of a layout as its reference picture has them, px of the reference frame. */
export interface PlatesOnReference {
  /** How far the row of the platforms' top faces stands above the top of the day words' boxes. */
  rise: number;
  /** One platform's width. */
  width: number;
}

/** The days of the row. */
export const WEEK_DAYS = 7;
/**
 * The day words' columns, px of the reference frame, as the screens lay them (src/ui/screens/now: `desktopParts`,
 * `ipadParts`, `phoneParts`); tests/frame-week.test.ts holds these to the screens' own parts on frames of many widths.
 */
export const WEEK_COLUMNS = {
  desktop: { first: 212, step: 163.9, top: 696 },
  ipad: { first: 192.2, step: 136.67, top: 752 },
  /** iPhone: the first column this far inside the margin, the last this much short of the far margin less the first's; the words' top this far above the week band's foot. */
  iphone: { inset: 20, lessAcross: 31.4, overFoot: 59 },
} as const;

/** The day columns of a laid-out frame: each one's middle and the top of the day words' boxes, CSS px of the frame. Null where the layout has no week row of platforms (Short, Glance). */
export function weekColumns(frame: FrameLayout): { xs: number[]; top: number } | null {
  const days = Array.from({ length: WEEK_DAYS }, (_, d) => d);
  if (frame.layout === 'desktop') {
    const row = WEEK_COLUMNS.desktop;
    return { xs: days.map((d) => frame.x(row.first + d * row.step, 'centre')), top: frame.y(row.top, 'middle') };
  }
  if (frame.layout === 'ipad') {
    const row = WEEK_COLUMNS.ipad;
    return { xs: days.map((d) => frame.x(row.first + d * row.step + (IPAD_DAY_NUDGE[d] ?? 0))), top: frame.y(row.top) };
  }
  const bands = frame.bands;
  if (frame.layout !== 'iphone' || bands === null) return null;
  const row = WEEK_COLUMNS.iphone, s = frame.s;
  const step = (frame.W - 2 * frame.margin - row.lessAcross * s) / (WEEK_DAYS - 1);
  return { xs: days.map((d) => frame.margin + row.inset * s + d * step), top: bands.weekTop + bands.weekHeight - row.overFoot * s };
}

/**
 * The week row of a laid-out frame for the stage. `plates`: the layout's platforms on its reference picture; the
 * row keeps its rise over the words and the platform its width, both by the frame's scale, and a platform is never
 * wider than the step between two columns.
 */
export function weekSeen(frame: FrameLayout, plates: PlatesOnReference | null): WeekSeen | null {
  const columns = weekColumns(frame);
  if (columns === null || plates === null) return null;
  const step = columns.xs.length > 1 ? columns.xs[1]! - columns.xs[0]! : Infinity;
  return { xs: columns.xs, y: columns.top - plates.rise * frame.s, widthPx: Math.min(plates.width * frame.s, step), ...(frame.bands !== null && !frame.bands.weekIcons ? { bare: true } : {}) };
}
