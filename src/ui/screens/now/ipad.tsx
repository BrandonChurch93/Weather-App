// Now on iPad: numbers are px of the reference frame (1194 x 834).
import type { ScreenPart, ScreenProps } from '../contract';
import { limitUnder } from '../../frame/ink';
import { Box, inksWithUnit, Put, T, WithUnit } from '../shared/Type';
import { heroPart, placePart, readings, warningPart, weekRow, type ReadingName } from './desktop';
import { hoursShown } from './hoursFrom';
import { ringType } from './ring';
import { ringSeen } from './ringSeen';

const AT: Record<ReadingName, { x: number; y: number; right: boolean }> = {
  wind: { x: 914, y: 139, right: false },
  humidity: { x: 1040, y: 139, right: true },
  pressure: { x: 914, y: 194, right: false },
  sun: { x: 1040, y: 194, right: true },
};
/** The ring's tube as the world draws it on iPad, px of the reference frame (SCREENS screen 1). */
const RING_TUBE = 12;
const WIDTH = 110;
/**
 * iPad 01: the picture sets each hour's type by hand, further out where the ring's moons and stars stand. How far
 * each stands from the reach's own place, by the hour of the clock face, px of the reference frame (MEASURED on the
 * approved picture by the type's ink; 12 and 6 stand where the reach puts them).
 */
export const IPAD_HOUR_NUDGE: Readonly<Record<number, readonly [number, number]>> = {
  1: [5.5, -5.5],
  2: [6, -1.5],
  3: [0, 0.5],
  4: [5, 5],
  5: [4.5, 11.5],
  7: [0.5, 2.5],
  8: [-7, -3.5],
  9: [-1, 0.5],
  10: [-4, -0.5],
  11: [-5, -4.5],
};
/** iPad 01: the days' columns as the picture sets them, each by its own word's width: px left of the even step, by day. */
export const IPAD_DAY_NUDGE = [0, 0, -1.5, -2, -3.5, -3.5, 0] as const;

function readingBlock(props: ScreenProps): ScreenPart[] {
  const { frame, nav } = props;
  return readings(props).map((r) => {
    const at = AT[r.name];
    const x = at.right ? WIDTH : 0;
    const align = at.right ? 'right' : 'left';
    return {
      name: `reading:${r.name}` as const,
      at: { x: at.x, y: at.y, width: WIDTH, height: 44 },
      block: { limit: limitUnder('label', ...inksWithUnit(r.value.text)) },
      press: () => nav.go(r.name),
      spoken: r.spoken,
      content: (
        <Box fill>
          <Put frame={frame} x={x} y={2} align={align}><T role="label">{r.label}</T></Put>
          <Put frame={frame} x={x} y={20} align={align}><WithUnit text={r.value.text} before={r.before} /></Put>
        </Box>
      ),
    };
  });
}

export function ipadParts(props: ScreenProps): ScreenPart[] {
  const { frame } = props;
  // The ring as the layout places it: the one arithmetic the world's ring is staged from too (D153).
  const ring = ringSeen(frame);
  return [
    ...placePart(props, { x: 44, y: 43 }, 'canonical', 27.5),
    ...heroPart(props, { x: 44, y: 136 }, { numeral: -15, condition: 148, feels: 187.5, note: 231, inset: 11.5 }),
    ...warningPart(props, { x: 44, y: 136 + 231 }, 'bar'),
    // The hours' type MEASURED against approved iPad 01: 1 px left of the reach, 1.5 px up at the top and the foot, 2 px down at the sides; the word NOW 3 px down.
    ...(ring === null ? [] : ringType(props, { cx: ring.x, cy: frame.y(366.5), rx: frame.px(243), ry: frame.px(243), gap: frame.px(5.5), footBeside: frame.px(6), radius: ring.radiusPx, tube: frame.px(RING_TUBE), centre: [ring.x, ring.y], shift: [frame.px(-1), frame.px(-1.5)], drop: frame.px(3.5), mark: [frame.px(22), frame.px(-11.5)], nudge: Object.fromEntries(Object.entries(IPAD_HOUR_NUDGE).map(([face, [x, y]]) => [face, [frame.px(x), frame.px(y)] as const])), hours: hoursShown(props.values, 12) })),
    ...readingBlock(props),
    ...weekRow(props, { first: 192.2, step: 136.67, y: 752, width: 110, height: 48, form: 'line', rows: [5, 24.5, 0], nudge: IPAD_DAY_NUDGE }),
  ];
}
