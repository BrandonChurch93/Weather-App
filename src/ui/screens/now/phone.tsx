// Now on iPhone: the bands of the frame (R02) place the blocks, so the
// numbers here are px of the reference frame measured from a band's top.
import { HOUR_GAP } from './hourWords';
import { copy } from '../../copy';
import type { CSSProperties } from 'react';
import type { ScreenPart, ScreenProps } from '../contract';
import { limitUnder } from '../../frame/ink';
import { labelWide, roleWide } from '../../frame/typeBox';
import { TEXT_SIZE_FACTOR, TEXT_SIZE_VARIABLE, UNIT_GAP_PERCENT_PX, UNIT_GAP_PX } from '../../type/settings';
import { flowOf, sizedIn } from '../shared/reflow';
import { splitUnit } from '../shared/words';
import { Box, inksWithUnit } from '../shared/Type';
import { DAY_ON_NOW, NUMERAL_ROOM, desktopParts, heroRowsOn, heroPart, placePart, readings, textSizeNow, warningPart, weekRow, type ReadingLines } from './desktop';
import { hoursShown } from './hoursFrom';
import { READING_WIDE, ReadingWords } from './readingWords';
import { HOUR_BOX, ringType } from './ring';
import { ringSeen } from './ringSeen';

const ROW = 23.5;
/** The ring's tube as the world draws it on iPhone, px (SCREENS screen 1). */
const RING_TUBE = 10;
const WIDTH = READING_WIDE.iphone;
/** R12: the top of the warning's label line under the top of the feels line, px of the reference frame. */
export const WARNING_UNDER_FEELS = 20;

/**
 * iPhone 01: the picture sets each hour's type by hand. How far each stands from the reach's own place, by the hour
 * of the clock face, px of the reference frame (MEASURED on the approved picture by the type's ink): 8 PM stands
 * 6 px higher, over its chance of rain.
 */
export const PHONE_HOUR_NUDGE: Readonly<Record<number, readonly [number, number]>> = {
  0: [1.5, 0],
  4: [-1, 0],
  6: [1.5, -0.5],
  8: [-0.5, -6],
  10: [-1, -2.5],
};
/** iPhone 01: the room between an hour's label and its temperature, px of the reference frame. */
export const PHONE_HOUR_GAP = HOUR_GAP.iphone;
/**
 * The fit of the hours' type (ring.tsx, `RingFit`; the lead's ruling of Dec 6, 2026, 7:09 AM MT). An hour sculpture's box as the
 * stage sets it, a share of the ring's radius (`RING_HOUR_BOX` of src/scenes/now/settings.ts: 0.27, seen 32 px on iPhone); a test
 * holds the two equal. How high the type stands as set, px of the reference frame, from its hang point (MEASURED in the
 * browser, the boxes of its lines, which hold the ink): 29.5 px its two lines, 45 px with a chance of rain.
 */
export const PHONE_HOUR_BOX = HOUR_BOX;
/** The ring's radius on iPhone 01, px of the reference frame: where the word NOW's step was read. */
export const PHONE_MARK_RADIUS = 120;
export const PHONE_HOUR_TWO = 29.5;
export const PHONE_HOUR_THREE = 45;

/** The least room between a reading's label and its value in the row, px of the reference frame. START: no page of the kit gives it. */
export const READING_ROW_GAP = 6;

/**
 * The most the readings' type may grow by the text size factor f of R44 with the label and the value of every row
 * still apart: the row is `READING_WIDE.iphone` px, the label at its left, the value at its right, and both grow.
 * FOUND on a live still at 393 x 852 with f 1.3, Dec 12, 2026: PRESSURE ran into "29.83 in". The widths are the type's
 * own at their widest (src/ui/frame/typeBox.ts), so the number is the true one or a little under it. One number for
 * the four rows, so they keep one size; never under 1, where the rows are the pictures'.
 */
export function readingsGrow(rows: readonly ReadingLines[]): number {
  const wide = (r: ReadingLines): number => {
    const { number, unit, percent } = splitUnit(r.value.text);
    return labelWide(r.label, 'iphone') + roleWide(`${r.before ? `${r.before} ` : ''}${number}`, 'value', 'iphone') + (unit !== '' ? (percent ? UNIT_GAP_PERCENT_PX : UNIT_GAP_PX.iphone) + roleWide(unit, 'unit', 'iphone') : 0);
  };
  const widest = Math.max(0, ...rows.map(wide));
  return widest > 0 ? Math.min(TEXT_SIZE_FACTOR.max, Math.max(TEXT_SIZE_FACTOR.min, (WIDTH - READING_ROW_GAP) / widest)) : TEXT_SIZE_FACTOR.max;
}

/**
 * The readings' rows on a short phone. The frame's first short step sets the numeral 88 px high where it was 112
 * (layout.ts, `heroNumeralShort`), so the condition's word begins 21.9 px higher, while the readings kept their four
 * rows of 23.5 px: the last row then ends under the top of the condition's word. FOUND on a live still of main
 * e078f60d at 320 x 640, text size 1, Dec 13, 2026: Thunderstorms lay on SUNSET, 13.2 px of its width and 2.9 px
 * of its height.
 *
 * Where the widest word the condition can read (`conditionMost`) at the text size in force comes nearer than
 * `before` px to the readings' column, the rows close up, so that the last row's ink ends `over` px above the top
 * of the condition's capitals; a row is never under `least` px. The first row stays where it was. The window and
 * the text size decide, never the word of the hour, so the rows do not move while the hours are turned (R50).
 *
 * MEASURED on that still and on one at text size 1.3, px of the reference frame: from a row's top a value's ink
 * ends 18 px down at text size 1 and 20 px at the rows' held growth of 1.13 (`inkFoot`, `inkGrows` for each 1 of
 * growth); the condition's capitals begin 5 px under its line's top at every text size (`capitals`).
 */
export const READINGS_CLOSE = { before: 8, over: 6, least: 19.5, inkFoot: 18, inkGrows: 16, capitals: 5 } as const;
/** The widest word the hero's condition can read, px of the reference frame at text size 1: the Showcase's words and Live mode's closed list (copy.ts, row 60). */
export function conditionMost(): number {
  return Math.max(0, ...[...Object.values(copy.condition), ...Object.values(copy.conditionWord)].map((word) => roleWide(word, 'condition', 'iphone')));
}
/**
 * The step from one reading's row to the next, px of the reference frame (`READINGS_CLOSE`): 23.5 wherever the
 * condition's widest word stays clear of the column or the last row ends over it as it is. `f` the text size in
 * force, `grow` the growth the rows' own type has, `count` the rows.
 */
export function readingsStep(frame: Pick<ScreenProps['frame'], 'W' | 'margin' | 's' | 'bands'>, f: number, grow: number, count = 4): number {
  const bands = frame.bands;
  if (!bands || count < 2) return ROW;
  const s = frame.s, c = READINGS_CLOSE;
  if (frame.margin + (conditionMost() * f + c.before) * s <= frame.W - frame.margin - WIDTH * s) return ROW;
  const fit = bands.heroNumeral / (112 * s);
  const under = (count - 1) * ROW + c.inkFoot + c.inkGrows * (grow - 1) - (102 * fit + c.capitals - c.over);
  return under > 0 ? Math.max(c.least, ROW - under / (count - 1)) : ROW;
}

/** The four readings in one column: label left, value right. One control for the four (R14). */
function readingColumn(props: ScreenProps, x: number, y: number): ScreenPart[] {
  const { frame, nav } = props;
  const rows = readings(props);
  if (rows.length === 0) return [];
  // The rows' type is held to the growth that keeps them apart, only where the root's f is over it: at f 1 the page is written as it was.
  const grow = readingsGrow(rows);
  // On a short phone the rows close up where the condition's widest word would reach under the last of them (`readingsStep`).
  const step = readingsStep(frame, textSizeNow(), Math.min(textSizeNow(), grow), rows.length);
  const held = textSizeNow() > grow ? ({ display: 'contents', [TEXT_SIZE_VARIABLE]: grow } as CSSProperties) : null;
  const out: ScreenPart[] = rows.map((r, i) => ({
    name: `reading:${r.name}` as const,
    sized: sizedIn(flowOf(props, `reading:${r.name}`)),
    at: { x, y: y + frame.px(i * step), width: frame.px(WIDTH), height: frame.px(ROW), space: 'frame' as const },
    block: { limit: limitUnder('label', ...inksWithUnit(r.value.text)) },
    content: held ? <span data-held-f="" style={held}><ReadingWords frame={frame} layout="iphone" reading={r} flow={flowOf(props, `reading:${r.name}`)} /></span> : <ReadingWords frame={frame} layout="iphone" reading={r} flow={flowOf(props, `reading:${r.name}`)} />,
  }));
  out.push({
    name: 'own:readings',
    at: { x, y, width: frame.px(WIDTH), height: frame.px((rows.length - 1) * step + ROW), space: 'frame' },
    press: () => nav.go('wind'),
    spoken: rows.map((r) => r.spoken.split('. ')[0]).join('. ') + `. ${copy.readAloud.opens(copy.page.wind)}`,
    content: <Box fill />,
  });
  return out;
}

export function phoneParts(props: ScreenProps): ScreenPart[] {
  const { frame } = props;
  const bands = frame.bands;
  // The ring as the layout places it: the one arithmetic the world's ring is staged from too (D153).
  const ring = ringSeen(frame);
  if (!bands || !ring) return desktopParts(props);
  const s = frame.s;
  const fit = bands.heroNumeral / (112 * s);
  const weekStep = (frame.W - 2 * frame.margin - 31.4 * s) / 6;
  const heroRows = heroRowsOn('iphone', frame);
  return [
    ...placePart(props),
    // The feels line 29.67 px under the condition's top (the lead's word, Dec 7, 2026, 6:11 AM MT). MEASURED on rainbow's
    // still: its ink's top at 252.33 px, iPhone 01's at 252.00; at 28 it stood at 250.33. The page sets a line of type on
    // whole px, so 251.33 and 252.33 are the two tops within reach. The warning line of R12 below keeps its own place.
    // The line's stated box is 22.33 px tall, so the hero's box ends where it has always ended (52 px under the
    // condition's top; MEASURED 7.3 px under the line's ink): no reader of that box moves (the lead's ruling, 6:35 AM MT).
    // The numeral ends NUMERAL_ROOM px before the readings' column (it stands `inset` left of the margin).
    ...heroPart(props, { x: frame.margin, y: bands.heroTop, space: 'frame' }, { ...heroRows, most: (frame.W - 2 * frame.margin) / s - WIDTH - NUMERAL_ROOM + (heroRows.inset ?? 0) }),
    // R12: one label line under the feels line.
    ...warningPart(props, { x: frame.margin, y: bands.heroTop + (102 * fit + 28 + WARNING_UNDER_FEELS) * s, space: 'frame' }, 'label'),
    ...readingColumn(props, frame.W - frame.margin - WIDTH * s, bands.heroTop),
    ...ringType(props, { cx: ring.x, cy: bands.ringTop + bands.ringHeight / 2, rx: ring.radiusPx + 48 * s, ry: ring.radiusPx + 39 * s, sides: 9 * s, radius: ring.radiusPx, tube: RING_TUBE * s, centre: [ring.x, ring.y], mark: [17 * s, -20.5 * s], markRadius: PHONE_MARK_RADIUS * s, gap: PHONE_HOUR_GAP * s, nudge: Object.fromEntries(Object.entries(PHONE_HOUR_NUDGE).map(([face, [x, y]]) => [face, [x * s, y * s] as const])), hours: hoursShown(props.values, 6, 2), fit: { left: frame.margin, right: frame.W - frame.margin, box: (PHONE_HOUR_BOX / 2) * ring.radiusPx, two: PHONE_HOUR_TWO * s, three: PHONE_HOUR_THREE * s } }),
    // On a frame narrower than the reference the columns close up: each day's box narrows so that 8 px stay between two of them; the 44 px target is the frame's, centred on it.
    ...weekRow(props, { first: frame.margin + 20 * s, step: weekStep, y: bands.weekTop + bands.weekHeight - 59 * s, width: Math.min(45 * s, weekStep - 8), height: 52 * s, ...DAY_ON_NOW.iphone, inFrame: true }),
  ];
}
