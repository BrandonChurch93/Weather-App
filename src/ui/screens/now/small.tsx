// Now on the Short and Glance layouts (SCREENS.md 2). No picture shows them:
// they are built from the words of the spec, in px of the frame.
import type { ScreenPart, ScreenProps } from '../contract';
import { limitUnder } from '../../frame/ink';
import { Box, inksWithUnit, Put, T, WithUnit } from '../shared/Type';
import { labelWide, roleSize } from '../../frame/typeBox';
import { capitalsHigh, lettersHigh } from '../../type/font';
import { PICTURE_TRACKING_EM } from '../../type/settings';
import { titleWidth } from '../../type/width';
import { heroPart, placePart, readings, textSizeNow, WARNING_BOX, warningPart, weekRow } from './desktop';
import { firstHourShown } from './hoursFrom';
import { placeMarks } from '../shared/move';

const COLUMN = 300;

/**
 * An hour of Short's row (SCREENS 2, Short layout: "label, 24 px icon, temperature"), in px of the part's own box: the
 * box, the label's top, the icon's top and side, the temperature's top. The label and the temperature are the page's
 * words; the icon is the canvas's, drawn in the box `shortHourIcons` names (src/ui/screens/icons.ts hands it on).
 */
export const SHORT_HOUR = { y: 68, width: 44, height: 66, label: 4, icon: 19, iconSize: 24, temp: 46 };

/** The hours of Short's row as the layout places them: the hour `k`, its place `i` in the row (from 1), the middle of its box in px of the frame. */
export function shortHours(props: Pick<ScreenProps, 'frame' | 'values'>): { k: number; i: number; x: number }[] {
  const { frame, values } = props;
  const s = frame.s;
  const from = frame.margin + COLUMN * s + 20 * s;
  const room = frame.W - frame.margin - from;
  // Two controls keep 8 px between their boxes (SCREENS 9): the row shows as many as stand 52 px apart in its room, six at most.
  const hours = Math.max(1, Math.min(6, Math.floor((room + 8 * s) / (52 * s))));
  // From the first whole hour after now (hoursFrom.ts; SCREENS 4, Equal 28): `i` is the place in the row, `k` the hour.
  const firstHour = firstHourShown(values);
  const out: { k: number; i: number; x: number }[] = [];
  for (let i = 1; i <= hours && firstHour + i - 1 < values.count('hour'); i += 1) {
    const k = firstHour + i - 1;
    if (!values.get(`hour[${k}].label`) || !values.get(`hour[${k}].temp`)) continue;
    out.push({ k, i, x: from + ((i - 0.5) * room) / hours });
  }
  return out;
}

/** The icon box of each hour of Short's row, in CSS px of the frame, with the hour it stands in. An hour with no code has none. */
export function shortHourIcons(props: Pick<ScreenProps, 'frame' | 'values'>): { k: number; code: string; rect: { x: number; y: number; width: number; height: number } }[] {
  const s = props.frame.s;
  const side = SHORT_HOUR.iconSize * s;
  return shortHours(props).flatMap(({ k, x }) => {
    const code = props.values.get(`hour[${k}].icon`)?.raw;
    return typeof code === 'string' ? [{ k, code, rect: { x: x - side / 2, y: (SHORT_HOUR.y + SHORT_HOUR.icon) * s, width: side, height: side } }] : [];
  });
}

/**
 * R12 on Short: the top of the warning's label line under the top of the feels line, px of the frame. The readings'
 * boxes begin 32 px under the feels line's top; at 17 the line's capitals stand about 8 px under the feels line's
 * foot and 10 px over the readings' labels. No picture shows it.
 */
export const SHORT_WARNING_UNDER_FEELS = 17;

/**
 * R12 with R44 on Short: at a raised text size the left column has no room for the label line. SEEN on a live still
 * with f 1.3, Dec 12, 2026 (667 x 375 and 560 x 320, Tornado): the feels line goes down and grows (y 182.8 to 202.8)
 * and lay on the label (y 185 to 202), words on words, with the readings' boxes beginning at y 202. So at any f over 1
 * the line stands in the right half instead, under the hours row: its 44 px target begins this many px under the
 * hours' boxes (two controls keep 8 px between their boxes, SCREENS 9), from the hours' left edge, or from further
 * left where the grown line would else run past the frame's margin. At f 1 nothing changes.
 */
export const SHORT_WARNING_UNDER_HOURS = 8;

/**
 * R12 with R44 on Short, the seats of the label line at a raised text size (the lead's D1353, 4, D1374 and D1426;
 * Dec 13, 2026). Under the hours row the line crosses the kind's sculpture, which the stage lays in the middle of the
 * room right of the column (src/scenes/camera.ts, `shortFraming`): SEEN at 560 x 320 and 667 x 375 at f 1.3 under
 * Hurricane and Tornado. The 300 px column holds (SCREENS 2, Short layout), and no word stands twice on one line. So
 * at any f over 1 the line takes the first of four seats that holds it, at the reader's text size, never smaller:
 * 1. UNDER THE FEELS LINE, R12's own seat, where the column holds the line and the frame has the room under the
 *    readings for every line over them at its full growth (`shortColumnGrows`) and for the label's own (`under`: how
 *    far the readings go down for it).
 * 2. No room there and the event NAMES the condition ("Hurricane Warning" over "Hurricane"; `eventNamesCondition`):
 *    the line ALONE IN THE CONDITION WORD'S PLACE, from the margin, its capitals on the word's baseline (`alone`). The
 *    word is not painted there; it stays in the page's text for a reader (desktop.tsx, `conditionUnpainted`).
 * 3. The event does not name the condition: AFTER THE WORD on the word's own line, its dot `gap` px after the word
 *    (`shortConditionWide`), only where it ends inside the column.
 *    A place with no condition word: on that line from the margin, the same way.
 * 4. Else UNDER THE HOURS ROW, the seat it had (`SHORT_WARNING_UNDER_HOURS`).
 * On the condition's line (2 and 3) its 44 px target begins `lead` px over the line, so it stands 8 px under the hours'
 * boxes and 8 px over the readings' (two controls keep 8 px between their boxes, SCREENS 9), and it wears no near
 * ground, as the condition word wears none.
 * `inkUnderRow`: the top of the condition's capitals under its row, MEASURED on live stills at f 1, 1.15 and 1.3 (y 147,
 * the row at 144). `inkUnderTop`: the top of the label's capitals under the line's own top, MEASURED the same way (1 px).
 * No picture shows it.
 */
export const SHORT_WARNING_BESIDE = { gap: 16, lead: 8, inkUnderRow: 3, inkUnderTop: 1 } as const;

/**
 * Does the event name the condition word (D1426, 4)? Compared without case and without a plural s, as whole words:
 * "Severe Thunderstorm Warning" names "Thunderstorms"; "Red Flag Warning" does not name "Sunny".
 */
export function eventNamesCondition(event: string | undefined, condition: string | undefined): boolean {
  const word = (condition ?? '').trim().toLowerCase().replace(/s$/, '');
  if (word === '' || !event) return false;
  const plain = (text: string): string => text.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  return ` ${plain(event)} `.replace(/s /g, ' ').includes(` ${plain(word)} `);
}

/**
 * The condition word's width on Short at the text size f, px of the reference: the title's measure (its weight is the
 * title's 560; src/ui/type/width.ts) at the word's own size and tracking. MEASURED on live stills, Dec 13, 2026:
 * "Hurricane" 97.9 px at f 1, 111.0 at 1.15 and 123.5 at 1.3; "Tornado" 103.2 at 1.3 (a browser sets larger type
 * tighter, so the word does not grow by f itself).
 */
export function shortConditionWide(condition: string, f: number): number {
  return titleWidth(condition, roleSize('condition', 'short') * f, PICTURE_TRACKING_EM.condition);
}

/** How far the feet of Short's date line and feels line go down at the text size f, px of the frame at s 1 (row 524). */
export function shortColumnGrows(f: number): { date: number; feels: number } {
  if (!(f > 1)) return { date: 0, feels: 0 };
  const body = roleSize('body', 'short'), line = roleSize('line', 'short');
  return { date: SHORT_ROWS.date * (f - 1) + lettersHigh(body * f) - lettersHigh(body), feels: (SHORT_ROWS.feels - SHORT_ROWS.condition) * (f - 1) + lettersHigh(line * f) - lettersHigh(line) };
}

/** Where Short's warning label line stands: its top left in px of the frame, and what its seat asks of the part and of the readings. */
export interface ShortWarningSeat {
  x: number;
  y: number;
  /** On the condition's line: the line's own width with its dot and the room over the line inside its target, px of the reference. */
  beside?: { wide: number; lead: number };
  /** Under the feels line at a raised text size: how far the readings go down for the label's own growth, px of the frame at s 1. */
  under?: number;
  /** The line stands alone in the condition word's place: the word is not painted (it stays in the page's text). */
  alone?: boolean;
}

/**
 * Where Short's warning label line begins (`SHORT_WARNING_BESIDE`): at text size 1 under the feels line; at a raised
 * text size under the feels line where the frame has the room (`room`: the px free under the readings at text size 1,
 * as `shortColumnDown` takes it), else on the condition's line (`condition` given, '' where the place has no word:
 * alone in the word's place where the event names it, else after the word where that ends inside the column), else
 * under the hours row. `heroDown`: how
 * far the hero stands down at this text size (`shortColumnDown`), px of the frame at s 1.
 */
export function shortWarningAt(frame: ScreenProps['frame'], event: string | undefined, f: number, condition?: string, heroDown = 0, room = 0): ShortWarningSeat {
  const s = frame.s;
  if (!(f > 1)) return { x: frame.margin, y: frame.top + (SHORT_ROWS.hero + SHORT_ROWS.feels + SHORT_WARNING_UNDER_FEELS) * s };
  const from = frame.margin + COLUMN * s + 20 * s;
  const words = labelWide(event, 'short');
  // The dot and its gap keep their size; the capitals grow by f.
  const wide = WARNING_BOX.dot + 8 + words * f;
  if (words > 0 && wide <= COLUMN) {
    const grows = shortColumnGrows(f);
    const label = roleSize('label', 'short');
    // The readings go down in whole px (`shortColumnDown`): by the feels line's way, and here by the capitals' growth too.
    const column = Math.floor(grows.date + grows.feels + 1e-6);
    const under = Math.ceil(Math.floor(grows.date + 1e-6) + grows.feels + capitalsHigh(label * f) - capitalsHigh(label) - 1e-6) - column;
    if (room >= grows.date + grows.feels && room >= column + under) {
      return { x: frame.margin, y: frame.top + (SHORT_ROWS.hero + Math.floor(grows.date + 1e-6) + SHORT_ROWS.feels + grows.feels + SHORT_WARNING_UNDER_FEELS) * s, under };
    }
    if (condition !== undefined) {
      // A place with no condition word (given as ''): nothing stands on that line, so the line begins at the margin.
      const word = condition.trim();
      const alone = eventNamesCondition(event, word);
      const before = alone || word === '' ? 0 : shortConditionWide(word, f) + SHORT_WARNING_BESIDE.gap;
      if (before + wide <= COLUMN) {
        const baseline = frame.top + (SHORT_ROWS.hero + heroDown + SHORT_ROWS.condition + SHORT_WARNING_BESIDE.inkUnderRow + capitalsHigh(roleSize('condition', 'short') * f)) * s;
        return { x: frame.margin + before * s, y: baseline - (SHORT_WARNING_BESIDE.inkUnderTop + capitalsHigh(roleSize('label', 'short') * f)) * s, beside: { wide, lead: SHORT_WARNING_BESIDE.lead }, ...(alone ? { alone } : {}) };
      }
    }
  }
  // The target's own width stays inside the frame too.
  const target = Math.max(WARNING_BOX.widthLabel, wide) * s;
  return { x: Math.max(frame.margin, Math.min(from, frame.W - frame.margin - target)), y: (SHORT_HOUR.y + SHORT_HOUR.height + SHORT_WARNING_UNDER_HOURS + WARNING_BOX.leadShort) * s };
}

/** The rows of Short's left column, px of the frame from its top: the date line under the name, the hero, the condition and the feels line inside the hero, the readings, the foot of their second row. */
export const SHORT_ROWS = { date: 25, hero: 48, condition: 84, feels: 110, readings: 190, readingsFoot: 286 } as const;

/**
 * R44 on Short (row 524, MEASURED on live pages at 667 x 375 and 560 x 320 with text size 1.3, Dec 13, 2026): the date
 * line under the name goes down and grows, its foot 12.5 px lower, while the numeral under it stays, so 10.5 px were
 * left between the two where 22 stand at text size 1; the feels line's foot goes 11.8 px down toward the readings,
 * whose boxes stay, and stood 4.2 px over them. So the hero goes down after the date line and the readings after both:
 * by as much as those lines' feet went down where the frame has the room under the readings, and else by the share of
 * it that the room holds. `room`: the px free under the readings at text size 1 (to 8 px over the week row where it
 * stands along the foot, else to the frame's margin). Whole px, never more than the room; nothing at text size 1.
 * Returned in px of the frame at s 1: how far the hero and how far the readings go down.
 */
export function shortColumnDown(f: number, room: number): { hero: number; readings: number } {
  if (!(f > 1) || !(room > 0)) return { hero: 0, readings: 0 };
  const { date, feels } = shortColumnGrows(f);
  const share = Math.min(1, room / (date + feels));
  return { hero: Math.floor(date * share + 1e-6), readings: Math.floor((date + feels) * share + 1e-6) };
}

/**
 * The px free under Short's readings at text size 1, px of the frame at s 1: to 8 px over the week row where it stands
 * along the foot, else to the frame's margin (`shortColumnDown`, `shortWarningAt`).
 */
export function shortRoomUnder(frame: ScreenProps['frame']): number {
  const s = frame.s;
  const readingsFoot = frame.top + SHORT_ROWS.readingsFoot * s;
  const footY = frame.H - 60 * s;
  return ((footY >= readingsFoot + 8 * s ? footY - 8 * s : frame.H - frame.margin) - readingsFoot) / s;
}

/** Short: the hero block and the four readings in the left column, six hours in one row under the tab pill, seven days along the foot. */
export function shortParts(props: ScreenProps): ScreenPart[] {
  const { frame, values, nav } = props;
  const s = frame.s;
  const left = frame.margin;
  const top = frame.top;
  const fit = 88 / 112;
  // The seven days stand in one row along the foot (SCREENS 2, Short layout): the whole width of the frame where the
  // row clears the readings by 8 px, day over high and low on one line; on a lower frame the row keeps to the right of
  // the left column, the low under the high.
  const readingsFoot = top + SHORT_ROWS.readingsFoot * s;
  const footY = frame.H - 60 * s;
  const weekAlongFoot = footY >= readingsFoot + 8 * s;
  // At a raised text size the hero and the readings go down after the lines over them, inside the room under the
  // readings (`shortColumnDown`); the week row stays where it stands at text size 1.
  const under = shortRoomUnder(frame);
  const down = shortColumnDown(textSizeNow(), under);
  const seat = shortWarningAt(frame, values.get('place.warning')?.text, textSizeNow(), values.get('now.condition')?.text ?? '', down.hero, under);
  // Is the line drawn (desktop.tsx, `warningPart`)? Only then do the readings go down for it.
  const warned = warningPart(props, { x: seat.x, y: seat.y, space: 'frame' }, 'label', undefined, seat.beside);
  const readingsDown = down.readings + (warned.length > 0 ? seat.under ?? 0 : 0);
  const out: ScreenPart[] = [
    ...placePart(props),
    ...heroPart(props, { x: left, y: top + (SHORT_ROWS.hero + down.hero) * s, space: 'frame' }, { numeral: 0, condition: SHORT_ROWS.condition, feels: SHORT_ROWS.feels, inset: 4, fit, feelsFollows: true, conditionUnpainted: warned.length > 0 && seat.alone === true }, 'short'),
    // R12: inside a warning, iPhone's one label line (a violet dot and the event) between the feels line and the
    // readings; at a raised text size there where the frame has the room, else on the condition's line or under the hours row (`shortWarningAt`).
    ...warned,
  ];
  readings(props).forEach((r, i) => {
    out.push({
      name: `reading:${r.name}` as const,
      at: { x: left + (i % 2) * 150 * s, y: top + (SHORT_ROWS.readings + readingsDown) * s + Math.floor(i / 2) * 52 * s, width: 140 * s, height: 44 * s, space: 'frame' },
      block: { limit: limitUnder('label', ...inksWithUnit(r.value.text)) },
      press: () => nav.go(r.name),
      spoken: r.spoken,
      content: (
        <Box fill>
          <Put frame={frame} y={4}><T role="label" dip={r.marks?.label}>{r.label}</T></Put>
          <Put frame={frame} y={21}><WithUnit text={r.value.text} before={r.before} dip={r.marks?.value} /></Put>
        </Box>
      ),
    });
  });
  const from = left + COLUMN * s + 20 * s;
  const room = frame.W - frame.margin - from;
  // Two controls keep 8 px between their boxes (SCREENS 9): a row shows as many as stand 52 px apart in its room, six hours and seven days at most.
  const fits = (most: number, width: number) => Math.max(1, Math.min(most, Math.floor((width + 8 * s) / (52 * s))));
  for (const { k, i, x } of shortHours(props)) {
    const label = values.get(`hour[${k}].label`);
    const temp = values.get(`hour[${k}].temp`);
    if (!label || !temp) continue;
    const marks = placeMarks(props, `hour:${k}`);
    out.push({
      name: `hour:${k}`,
      group: 'hours',
      at: { x, y: SHORT_HOUR.y * s, width: SHORT_HOUR.width * s, height: SHORT_HOUR.height * s, space: 'frame', hang: ['centre', 'top'] },
      block: { limit: limitUnder(i === 1 ? 'label.lit' : 'label', 'value') },
      press: () => nav.go('tonight'),
      spoken: `${label.spoken}, ${temp.spoken}`,
      content: (
        <Box fill>
          <Put frame={frame} x={SHORT_HOUR.width / 2} y={SHORT_HOUR.label} align="centre"><T role="label" lit={i === 1} dip={marks.label}>{label.text}</T></Put>
          <Put frame={frame} x={SHORT_HOUR.width / 2} y={SHORT_HOUR.temp} align="centre"><T role="value" dip={marks.value}>{temp.text}</T></Put>
        </Box>
      ),
    });
  }
  if (weekAlongFoot) {
    const across = frame.W - 2 * frame.margin;
    const step = across / 7;
    out.push(...weekRow(props, { first: frame.margin + step / 2, step, y: footY, width: Math.min(80 * s, step - 8 * s), height: 44 * s, form: 'line', rows: [4, 22, 0], inFrame: true }));
  } else {
    const days = fits(7, room);
    out.push(...weekRow(props, { first: from + room / (2 * days), step: room / days, y: frame.H - 70 * s, width: 44 * s, height: 58 * s, form: 'stack', rows: [3, 20, 40], inFrame: true, days }));
  }
  return out;
}

/** Glance: the temperature and the condition only, no controls. */
export function glanceParts(props: ScreenProps): ScreenPart[] {
  const { frame } = props;
  const all = heroPart(props, { x: frame.margin, y: frame.top, space: 'frame' }, { numeral: 0, condition: 84, inset: 4, fit: 88 / 112 }, 'short', true);
  return all;
}
