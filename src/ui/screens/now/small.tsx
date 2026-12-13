// Now on the Short and Glance layouts (SCREENS.md 2). No picture shows them:
// they are built from the words of the spec, in px of the frame.
import type { ScreenPart, ScreenProps } from '../contract';
import { limitUnder } from '../../frame/ink';
import { Box, inksWithUnit, Put, T, WithUnit } from '../shared/Type';
import { heroPart, placePart, readings, warningPart, weekRow } from './desktop';
import { firstHourShown } from './hoursFrom';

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

/** Short: the hero block and the four readings in the left column, six hours in one row under the tab pill, seven days along the foot. */
export function shortParts(props: ScreenProps): ScreenPart[] {
  const { frame, values, nav } = props;
  const s = frame.s;
  const left = frame.margin;
  const top = frame.top;
  const fit = 88 / 112;
  const out: ScreenPart[] = [
    ...placePart(props),
    ...heroPart(props, { x: left, y: top + 48 * s, space: 'frame' }, { numeral: 0, condition: 84, feels: 110, inset: 4, fit, feelsFollows: true }, 'short'),
    // R12: inside a warning, iPhone's one label line (a violet dot and the event) between the feels line and the readings.
    ...warningPart(props, { x: left, y: top + (48 + 110 + SHORT_WARNING_UNDER_FEELS) * s, space: 'frame' }, 'label'),
  ];
  readings(props).forEach((r, i) => {
    out.push({
      name: `reading:${r.name}` as const,
      at: { x: left + (i % 2) * 150 * s, y: top + 190 * s + Math.floor(i / 2) * 52 * s, width: 140 * s, height: 44 * s, space: 'frame' },
      block: { limit: limitUnder('label', ...inksWithUnit(r.value.text)) },
      press: () => nav.go(r.name),
      spoken: r.spoken,
      content: (
        <Box fill>
          <Put frame={frame} y={4}><T role="label">{r.label}</T></Put>
          <Put frame={frame} y={21}><WithUnit text={r.value.text} before={r.before} /></Put>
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
    out.push({
      name: `hour:${k}`,
      group: 'hours',
      at: { x, y: SHORT_HOUR.y * s, width: SHORT_HOUR.width * s, height: SHORT_HOUR.height * s, space: 'frame', hang: ['centre', 'top'] },
      block: { limit: limitUnder(i === 1 ? 'label.lit' : 'label', 'value') },
      press: () => nav.go('tonight'),
      spoken: `${label.spoken}, ${temp.spoken}`,
      content: (
        <Box fill>
          <Put frame={frame} x={SHORT_HOUR.width / 2} y={SHORT_HOUR.label} align="centre"><T role="label" lit={i === 1}>{label.text}</T></Put>
          <Put frame={frame} x={SHORT_HOUR.width / 2} y={SHORT_HOUR.temp} align="centre"><T role="value">{temp.text}</T></Put>
        </Box>
      ),
    });
  }
  // The seven days stand in one row along the foot (SCREENS 2, Short layout): the whole width of the frame where the
  // row clears the readings by 8 px, day over high and low on one line; on a lower frame the row keeps to the right of
  // the left column, the low under the high.
  const readingsFoot = top + (190 + 52 + 44) * s;
  const footY = frame.H - 60 * s;
  if (footY >= readingsFoot + 8 * s) {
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
