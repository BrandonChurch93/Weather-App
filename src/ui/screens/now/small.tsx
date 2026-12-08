// Now on the Short and Glance layouts (SCREENS.md 2). No picture shows them:
// they are built from the words of the spec, in px of the frame.
import type { ScreenPart, ScreenProps } from '../contract';
import { limitUnder } from '../../frame/ink';
import { Box, inksWithUnit, Put, T, WithUnit } from '../shared/Type';
import { heroPart, placePart, readings, weekRow } from './desktop';
import { firstHourShown } from './hoursFrom';

const COLUMN = 300;

/** Short: the hero block and the four readings in the left column, six hours in one row under the tab pill, seven days along the foot. */
export function shortParts(props: ScreenProps): ScreenPart[] {
  const { frame, values, nav } = props;
  const s = frame.s;
  const left = frame.margin;
  const top = frame.top;
  const fit = 88 / 112;
  const out: ScreenPart[] = [
    ...placePart(props, { x: left, y: top, space: 'frame' }, 'short', 25),
    ...heroPart(props, { x: left, y: top + 48 * s, space: 'frame' }, { numeral: 0, condition: 84, feels: 110, inset: 4, fit }, 'short'),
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
  const hours = fits(6, room);
  // From the first whole hour after now (hoursFrom.ts; SCREENS 4, Equal 28): `i` is the place in the row, `k` the hour.
  const firstHour = firstHourShown(values);
  for (let i = 1; i <= hours && firstHour + i - 1 < values.count('hour'); i += 1) {
    const k = firstHour + i - 1;
    const label = values.get(`hour[${k}].label`);
    const temp = values.get(`hour[${k}].temp`);
    if (!label || !temp) continue;
    out.push({
      name: `hour:${k}`,
      group: 'hours',
      at: { x: from + ((i - 0.5) * room) / hours, y: 68 * s, width: 44 * s, height: 44 * s, space: 'frame', hang: ['centre', 'top'] },
      block: { limit: limitUnder(i === 1 ? 'label.lit' : 'label', 'value') },
      press: () => nav.go('tonight'),
      spoken: `${label.spoken}, ${temp.spoken}`,
      content: (
        <Box fill>
          <Put frame={frame} x={22} y={6} align="centre"><T role="label" lit={i === 1}>{label.text}</T></Put>
          <Put frame={frame} x={22} y={23} align="centre"><T role="value">{temp.text}</T></Put>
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
