// Now on the Short and Glance layouts (SCREENS.md 2). No picture shows them:
// they are built from the words of the spec, in px of the frame.
import type { ScreenPart, ScreenProps } from '../contract';
import { Box, Put, T, WithUnit } from '../shared/Type';
import { heroPart, placePart, readings, weekRow } from './desktop';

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
  for (let k = 1; k <= 6 && k < values.count('hour'); k += 1) {
    const label = values.get(`hour[${k}].label`);
    const temp = values.get(`hour[${k}].temp`);
    if (!label || !temp) continue;
    out.push({
      name: `hour:${k}`,
      group: 'hours',
      at: { x: from + ((k - 0.5) * room) / 6, y: 68 * s, width: 44 * s, height: 44 * s, space: 'frame', hang: ['centre', 'top'] },
      press: () => nav.go('tonight'),
      spoken: `${label.spoken}, ${temp.spoken}`,
      content: (
        <Box fill>
          <Put frame={frame} x={22} y={6} align="centre"><T role="label" lit={k === 1}>{label.text}</T></Put>
          <Put frame={frame} x={22} y={23} align="centre"><T role="value">{temp.text}</T></Put>
        </Box>
      ),
    });
  }
  // Seven days in half the frame are 46 px apart: the low goes under the high, where a line of both would run into the next day.
  out.push(...weekRow(props, { first: from + room / 14, step: room / 7, y: frame.H - 70 * s, width: 44 * s, height: 58 * s, form: 'stack', rows: [3, 20, 40], inFrame: true }));
  return out;
}

/** Glance: the temperature and the condition only, no controls. */
export function glanceParts(props: ScreenProps): ScreenPart[] {
  const { frame } = props;
  const all = heroPart(props, { x: frame.margin, y: frame.top, space: 'frame' }, { numeral: 0, condition: 84, inset: 4, fit: 88 / 112 }, 'short', true);
  return all;
}
