// Now on iPhone: the bands of the frame (R02) place the blocks, so the
// numbers here are px of the reference frame measured from a band's top.
import { copy } from '../../copy';
import type { ScreenPart, ScreenProps } from '../contract';
import { Box, Put, T, WithUnit } from '../shared/Type';
import { desktopParts, heroPart, placePart, readings, weekRow } from './desktop';
import { ringType } from './ring';

const ROW = 23.5;
const WIDTH = 140;

/** The four readings in one column: label left, value right. One control for the four (R14). */
function readingColumn(props: ScreenProps, x: number, y: number): ScreenPart[] {
  const { frame, nav } = props;
  const rows = readings(props);
  if (rows.length === 0) return [];
  const out: ScreenPart[] = rows.map((r, i) => ({
    name: `reading:${r.name}` as const,
    at: { x, y: y + frame.px(i * ROW), width: frame.px(WIDTH), height: frame.px(ROW), space: 'frame' as const },
    content: (
      <Box fill>
        <Put frame={frame} x={0} y={6.5}><T role="label">{r.label}</T></Put>
        <Put frame={frame} x={WIDTH} y={4.5} align="right"><WithUnit text={r.value.text} before={r.before} /></Put>
      </Box>
    ),
  }));
  out.push({
    name: 'own:readings',
    at: { x, y, width: frame.px(WIDTH), height: frame.px(rows.length * ROW), space: 'frame' },
    press: () => nav.go('wind'),
    spoken: rows.map((r) => r.spoken.split('. ')[0]).join('. ') + `. ${copy.readAloud.opens(copy.page.wind)}`,
    content: <Box fill />,
  });
  return out;
}

export function phoneParts(props: ScreenProps): ScreenPart[] {
  const { frame } = props;
  const bands = frame.bands;
  if (!bands) return desktopParts(props);
  const s = frame.s;
  const fit = bands.heroNumeral / (112 * s);
  return [
    ...placePart(props, { x: frame.margin, y: bands.controlsTop + s, space: 'frame' }, 'short', 27),
    ...heroPart(props, { x: frame.margin, y: bands.heroTop, space: 'frame' }, { numeral: -10 * fit, condition: 102 * fit, feels: 102 * fit + 28, inset: 8, fit: fit === 1 ? undefined : fit }),
    ...readingColumn(props, frame.W - frame.margin - WIDTH * s, bands.heroTop - s),
    ...ringType(props, { cx: frame.W / 2 - 1.5 * s, cy: bands.ringTop + bands.ringHeight / 2, rx: bands.ringRadius + 48 * s, ry: bands.ringRadius + 39 * s, sides: 9 * s, radius: bands.ringRadius, mark: [17 * s, -20.5 * s], hours: [1, 3, 5, 7, 9, 11] }),
    ...weekRow(props, { first: 40 * s, step: 53.6 * s, y: bands.weekTop + bands.weekHeight - 59 * s, width: 50 * s, height: 52 * s, form: 'stack', rows: [1.5, 18.5, 38], inFrame: true }),
  ];
}
