// Now on iPhone: the bands of the frame (R02) place the blocks, so the
// numbers here are px of the reference frame measured from a band's top.
import { HOUR_GAP } from './hourWords';
import { copy } from '../../copy';
import type { CSSProperties } from 'react';
import type { ScreenPart, ScreenProps } from '../contract';
import { limitUnder } from '../../frame/ink';
import { labelWide, roleSize, roleWide } from '../../frame/typeBox';
import { capitalsHigh, lettersHigh } from '../../type/font';
import { TEXT_SIZE_FACTOR, TEXT_SIZE_VARIABLE, UNIT_GAP_PERCENT_PX, UNIT_GAP_PX } from '../../type/settings';
import { typeScale } from '../../type/ease';
import { flowOf, sizedIn } from '../shared/reflow';
import { textSizeIn } from '../shared/textSize';
import { splitUnit } from '../shared/words';
import { Box, inksWithUnit } from '../shared/Type';
import { DAY_ON_NOW, NUMERAL_ROOM, desktopParts, heroRowsOn, heroPart, placePart, readings, textSizeNow, warningPart, weekRow, type ReadingLines } from './desktop';
import { hoursShown } from './hoursFrom';
import { READING_WIDE, ReadingWords } from './readingWords';
import { HOUR_BOX, RING_BAND_ROOM, ringType } from './ring';
import { ringSeen } from './ringSeen';

const ROW = 23.5;
/** The ring's tube as the world draws it on iPhone, px (SCREENS screen 1). */
const RING_TUBE = 10;
const WIDTH = READING_WIDE.iphone;
/** R12: the top of the warning's label line under the top of the feels line, px of the reference frame. */
export const WARNING_UNDER_FEELS = 20;

/** R12 at a raised text size: the px a grown label keeps clear over the ring's top hour. */
export const WARNING_CLEAR = 1;
/** The label's words start this far right of the line's left edge: the dot and its gap (`WARNING_BOX.dot` + 8), px of the reference frame. */
const WARNING_LABEL_LEAD = 14;

/**
 * R12 at a raised text size (R44; row 523, FOUND Dec 12, 2026, on a live page at 393 x 852 with text size 1.3: the
 * feels line goes down with the condition's height and lay on the label, which stayed). The label's line follows
 * the feels line: its top stands as far under the feels line's foot as at text size 1. Under it stands the ring's
 * top hour, which does not move, so the room is what is left between the two:
 *   - the label at the device's text size where it stands in that room with `WARNING_CLEAR` px to spare, and its
 *     end before the right margin (393 x 852: text size 1.15, 15 px in 20.7);
 *   - else at text size 1, the same gap under the feels line where the room holds it, set in the room's middle
 *     where it does not (393 x 852 at 1.3: 14 px in 14.2). The label is capitals: where the room is less than its
 *     line but holds its capitals, the two lines' boxes cross and the letters do not (390 x 844 at 1.3: 8 px of
 *     capitals in 10.4);
 *   - with no room for its capitals either (320 x 640, at every text size: row 529, open), under the feels line
 *     as before.
 * One place for every event, never smaller than at text size 1; at text size 1 the label stands where it stood,
 * to the px, on every frame whose room holds it with its gap. Lengths in px of the page: `base` the label line's
 * top at text size 1, `feelsUnder` the feels line's top under the condition's at text size 1, `ringTop` the top of
 * the ring's top hour's words, `wide` the label's words with their dot at text size 1 and `most` the room for them.
 */
export function warningLabelSeat(f: number, s: number, base: number, feelsUnder: number, ringTop: number, wide: number, most: number): { y: number; grow: number } {
  const line = roleSize('line', 'iphone') * s, label = roleSize('label', 'iphone') * s;
  // The label's top where it follows the feels line: down by the feels line's own way and by what its letters grow.
  const follows = base + feelsUnder * (f - 1) + lettersHigh(line * f) - lettersHigh(line);
  const gap = (28 + WARNING_UNDER_FEELS) * s - feelsUnder - lettersHigh(line);
  const room = ringTop - (follows - gap);
  if (f > 1 && gap + lettersHigh(label * f) + WARNING_CLEAR <= room && wide * f <= most) return { y: follows, grow: f };
  const high = lettersHigh(label);
  if (gap + high <= room || capitalsHigh(label) > room) return { y: follows, grow: 1 };
  return { y: follows - gap + (room - high) / 2, grow: 1 };
}

/** Row 529: the px of clear ink two lines keep where the label closes up. */
export const LINES_CLEAR = 2;
/** The label's capitals: their top under the line's top and their height, px at the text size 1 (MEASURED on stills). */
const LABEL_INK = { under: 1, high: 8 } as const;
/**
 * Row 529 (FOUND Dec 14, 2026 at 320 x 640 and 375 x 667 at 1.15 and 1.3): on a phone whose ring band is shorter
 * than the picture's the label held at the text size 1 went down onto the top hour's name. There the lines close
 * up: the label's capitals end `LINES_CLEAR` px over the name's ink (1 px under `ringTop`), and the feels line,
 * whose ink ends 2 px or more over its letters' foot, stands higher by `up` so that it ends `LINES_CLEAR` px over
 * the capitals. `y` the seat's own place (`warningLabelSeat`, whose lengths these are); nothing moves where both
 * already hold.
 */
export function labelClosesUp(y: number, f: number, s: number, base: number, feelsUnder: number, ringTop: number): { y: number; up: number } {
  // The feels line's letters' foot at f (`warningLabelSeat`: follows less gap).
  const foot = base - (28 + WARNING_UNDER_FEELS) * s + feelsUnder * f + lettersHigh(roleSize('line', 'iphone') * s * f);
  const least = foot - 2 * s + (LINES_CLEAR - LABEL_INK.under) * s;
  const to = Math.min(Math.max(y, least), ringTop + (1 - LINES_CLEAR - LABEL_INK.under - LABEL_INK.high) * s);
  return { y: to, up: Math.max(0, least - to) };
}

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

/**
 * The line the lowest hour's type ends over on a phone whose ring's band is shorter than the picture's (ring.tsx,
 * `lowHourGrow`), px of the reference frame: over the week band's top where the row has its icons, over the top of
 * the day words' boxes where it has none (the third step of a short phone). MEASURED on a still at 360 x 740,
 * Dec 14, 2026: the icons' tops stand as much as 14 px over the week band's top; 2 px clear of them. 4 px clear
 * of the day's name.
 */
export const LOW_HOUR_OVER = { icons: 16, words: 4 } as const;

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
export function readingsStep(frame: ScreenProps['frame'], f: number, grow: number, count = 4): number {
  const bands = frame.bands;
  if (!bands || count < 2) return ROW;
  const s = frame.s, c = READINGS_CLOSE;
  if (frame.margin + (conditionMost() * f + c.before) * s <= frame.W - frame.margin - WIDTH * s) return ROW;
  const fit = bands.heroNumeral / (112 * s);
  const under = (count - 1) * ROW + c.inkFoot + c.inkGrows * (grow - 1) - (102 * fit + c.capitals - c.over);
  return under > 0 ? Math.max(c.least, ROW - under / (count - 1)) : ROW;
}

/** The week row at a raised text size: the px two neighbours' names, highs and lows keep between them. */
export const DAY_CLEAR = 6;
/**
 * The text size factor the week row takes at `step` px between two days: f where every two neighbours keep DAY_CLEAR
 * between them at f, else the largest under it at which they do, never under 1. `scale` is what the phone's type is
 * multiplied by (`typeScale`). FOUND Dec 14, 2026 at 320 x 640 at 1.3: the first name stood over the second by 1.3 px.
 */
export function weekGrow(values: ScreenProps['values'], step: number, scale: number, f: number = textSizeNow()): number {
  let grow = f;
  for (let d = 0; f > 1 && d + 1 < Math.min(7, values.count('day')); d += 1) {
    const wide = (n: number): number[] => [labelWide(values.get(`day[${n}].name`)?.text, 'iphone'), roleWide(values.get(`day[${n}].high`)?.text, 'value', 'iphone'), roleWide(values.get(`day[${n}].low`)?.text, 'secondLine', 'iphone')];
    const here = wide(d);
    const next = wide(d + 1);
    for (let i = 0; i < 3; i += 1) grow = Math.min(grow, textSizeIn(((here[i]! + next[i]!) / 2) * scale, step - DAY_CLEAR, f));
  }
  return grow;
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
  // A ring's band without the picture's room: the lowest hour's type ends over the week row (`LOW_HOUR_OVER`).
  const lowOver = bands.ringHeight < RING_BAND_ROOM * s ? (bands.weekIcons ? bands.weekTop - LOW_HOUR_OVER.icons * s : bands.weekTop + bands.weekHeight - (59 + LOW_HOUR_OVER.words) * s) : null;
  const ringParts = ringType(props, { cx: ring.x, cy: bands.ringTop + bands.ringHeight / 2, rx: ring.radiusPx + 48 * s, ry: ring.radiusPx + 39 * s, sides: 9 * s, radius: ring.radiusPx, tube: RING_TUBE * s, centre: [ring.x, ring.y], mark: [17 * s, -20.5 * s], markRadius: PHONE_MARK_RADIUS * s, gap: PHONE_HOUR_GAP * s, nudge: Object.fromEntries(Object.entries(PHONE_HOUR_NUDGE).map(([face, [x, y]]) => [face, [x * s, y * s] as const])), hours: hoursShown(props.values, 6, 2), ...(lowOver !== null ? { low: { over: lowOver, f: textSizeNow() } } : null), fit: { left: frame.margin, right: frame.W - frame.margin, box: (PHONE_HOUR_BOX / 2) * ring.radiusPx, two: PHONE_HOUR_TWO * s, three: PHONE_HOUR_THREE * s } });
  // The ring's top hour: the top of its words' box (ring.tsx: 2 px over the part's own place).
  const ringTop = ringParts.reduce((top, part) => (part.name.startsWith('hour:') && part.at ? Math.min(top, part.at.y) : top), Infinity);
  const f = textSizeNow();
  const base = bands.heroTop + (102 * fit + 28 + WARNING_UNDER_FEELS) * s, feelsUnder = (heroRows.feels! - heroRows.condition) * s;
  const seat = warningLabelSeat(f, s, base, feelsUnder, ringTop, (WARNING_LABEL_LEAD + labelWide(props.values.get('place.warning')?.text, 'iphone')) * s, frame.W - 2 * frame.margin);
  // Row 529: on a short ring band the label held at the text size 1 and the feels line close up over the top hour's name.
  const closed = seat.grow === 1 && bands.ringHeight < RING_BAND_ROOM * s ? labelClosesUp(seat.y, f, s, base, feelsUnder, ringTop) : { y: seat.y, up: 0 };
  // R12: one label line under the feels line, which it follows at a raised text size (`warningLabelSeat`).
  const warning = warningPart(props, { x: frame.margin, y: closed.y, space: 'frame' }, 'label', seat.grow < f ? seat.grow : undefined);
  return [
    ...placePart(props),
    // The feels line 29.67 px under the condition's top (the lead's word, Dec 7, 2026, 6:11 AM MT). MEASURED on rainbow's
    // still: its ink's top at 252.33 px, iPhone 01's at 252.00; at 28 it stood at 250.33. The page sets a line of type on
    // whole px, so 251.33 and 252.33 are the two tops within reach. The warning line of R12 below keeps its own place.
    // The line's stated box is 22.33 px tall, so the hero's box ends where it has always ended (52 px under the
    // condition's top; MEASURED 7.3 px under the line's ink): no reader of that box moves (the lead's ruling, 6:35 AM MT).
    // The numeral ends NUMERAL_ROOM px before the readings' column (it stands `inset` left of the margin).
    ...heroPart(props, { x: frame.margin, y: bands.heroTop, space: 'frame' }, { ...heroRows, most: (frame.W - 2 * frame.margin) / s - WIDTH - NUMERAL_ROOM + (heroRows.inset ?? 0), ...(warning.length > 0 && closed.up > 0 ? { feelsUp: closed.up } : {}) }),
    ...warning,
    ...readingColumn(props, frame.W - frame.margin - WIDTH * s, bands.heroTop),
    ...ringParts,
    // On a frame narrower than the reference the columns close up: each day's box narrows so that 8 px stay between two of them; the 44 px target is the frame's, centred on it.
    ...weekRow(props, { first: frame.margin + 20 * s, step: weekStep, y: bands.weekTop + bands.weekHeight - 59 * s, width: Math.min(45 * s, weekStep - 8), height: 52 * s, ...DAY_ON_NOW.iphone, inFrame: true, grow: weekGrow(props.values, weekStep, typeScale('iphone', s)) }),
  ];
}
