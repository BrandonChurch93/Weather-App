// Now on iPhone: the bands of the frame (R02) place the blocks, so the
// numbers here are px of the reference frame measured from a band's top.
import { copy } from '../../copy';
import type { ScreenPart, ScreenProps } from '../contract';
import { Box, Put, T, WithUnit } from '../shared/Type';
import { desktopParts, heroPart, placePart, readings, weekRow } from './desktop';
import { ringType } from './ring';

const ROW = 23.5;
/** The world draws the ring's centre this far above the middle of the ring's band of the frame: (195, 456) on the reference frame, where the band's middle is y 462. */
const RING_ABOVE = 6;
/** The ring's tube as the world draws it on iPhone, px (SCREENS screen 1). */
const RING_TUBE = 10;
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
        <Put frame={frame} x={0} y={5.5}><T role="label">{r.label}</T></Put>
        <Put frame={frame} x={WIDTH} y={3.5} align="right"><WithUnit text={r.value.text} before={r.before} /></Put>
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
  const weekStep = (frame.W - 2 * frame.margin - 31.4 * s) / 6;
  return [
    ...placePart(props, { x: frame.margin, y: bands.controlsTop + s, space: 'frame' }, 'short', 27),
    ...heroPart(props, { x: frame.margin, y: bands.heroTop, space: 'frame' }, { numeral: -10 * fit, condition: 102 * fit, feels: 102 * fit + 28, inset: 8, fit: fit === 1 ? undefined : fit }),
    ...readingColumn(props, frame.W - frame.margin - WIDTH * s, bands.heroTop),
    ...ringType(props, { cx: frame.W / 2 - 1.5 * s, cy: bands.ringTop + bands.ringHeight / 2, rx: bands.ringRadius + 48 * s, ry: bands.ringRadius + 39 * s, sides: 9 * s, radius: bands.ringRadius, tube: RING_TUBE * s, centre: [frame.W / 2 - 1.5 * s, bands.ringTop + bands.ringHeight / 2 - RING_ABOVE * s], mark: [17 * s, -20.5 * s], hours: [1, 3, 5, 7, 9, 11] }),
    // On a frame narrower than the reference the columns close up: each day's box narrows so that 8 px stay between two of them; the 44 px target is the frame's, centred on it.
    ...weekRow(props, { first: frame.margin + 20 * s, step: weekStep, y: bands.weekTop + bands.weekHeight - 59 * s, width: Math.min(45 * s, weekStep - 8), height: 52 * s, form: 'stack', rows: [1.5, 18.5, 38], inFrame: true }),
  ];
}
