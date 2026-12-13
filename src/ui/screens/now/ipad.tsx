// Now on iPad: numbers are px of the reference frame (1194 x 834).
import { HOUR_GAP } from './hourWords';
import type { ScreenPart, ScreenProps } from '../contract';
import { limitUnder } from '../../frame/ink';
import { flowOf, sizedIn } from '../shared/reflow';
import { inksWithUnit } from '../shared/Type';
import { DAY_ON_NOW, heroPart, heroRowsOn, placePart, readings, warningPart, weekRow, type ReadingName } from './desktop';
import { hoursShown } from './hoursFrom';
import { READING_WIDE, ReadingWords } from './readingWords';
import { ringType } from './ring';
import { ringSeen } from './ringSeen';

/** The four boxes; the right column's two are set from the box's right edge (`IPAD_FROM_RIGHT`, readingWords.tsx). */
const AT: Record<ReadingName, { x: number; y: number }> = {
  wind: { x: 914, y: 139 },
  humidity: { x: 1040, y: 139 },
  pressure: { x: 914, y: 194 },
  sun: { x: 1040, y: 194 },
};
/** The ring's tube as the world draws it on iPad, px of the reference frame (SCREENS screen 1). */
const RING_TUBE = 12;
const WIDTH = READING_WIDE.ipad;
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
    return {
      name: `reading:${r.name}` as const,
      sized: sizedIn(flowOf(props, `reading:${r.name}`)),
      at: { x: at.x, y: at.y, width: WIDTH, height: 44 },
      block: { limit: limitUnder('label', ...inksWithUnit(r.value.text)) },
      press: () => nav.go(r.name),
      spoken: r.spoken,
      content: <ReadingWords frame={frame} layout="ipad" reading={r} flow={flowOf(props, `reading:${r.name}`)} />,
    };
  });
}

/** The four readings' boxes as the block places them, CSS px of the frame, by name. */
export function ipadReadingBoxes(props: ScreenProps): { name: ReadingName; x: number; y: number; width: number; height: number }[] {
  const { frame } = props;
  return readings(props).map((r) => ({ name: r.name, x: frame.x(AT[r.name].x, 'left'), y: frame.y(AT[r.name].y, 'top'), width: frame.px(WIDTH), height: frame.px(44) }));
}

export function ipadParts(props: ScreenProps): ScreenPart[] {
  const { frame } = props;
  // The ring as the layout places it: the one arithmetic the world's ring is staged from too (D153).
  const ring = ringSeen(frame);
  return [
    ...placePart(props),
    ...heroPart(props, { x: 44, y: 136 }, heroRowsOn('ipad', props.frame)),
    ...warningPart(props, { x: 44, y: 136 + 231 }, 'bar'),
    // The hours' type MEASURED against approved iPad 01: 1 px left of the reach, 1.5 px up at the top and the foot, 2 px down at the sides; the word NOW 3 px down.
    ...(ring === null ? [] : ringType(props, { cx: ring.x, cy: frame.y(366.5), rx: frame.px(243), ry: frame.px(243), gap: frame.px(HOUR_GAP.ipad), radius: ring.radiusPx, tube: frame.px(RING_TUBE), centre: [ring.x, ring.y], shift: [frame.px(-1), frame.px(-1.5)], drop: frame.px(3.5), mark: [frame.px(22), frame.px(-11.5)], nudge: Object.fromEntries(Object.entries(IPAD_HOUR_NUDGE).map(([face, [x, y]]) => [face, [frame.px(x), frame.px(y)] as const])), hours: hoursShown(props.values, 12) })),
    ...readingBlock(props),
    ...weekRow(props, { first: 192.2, step: 136.67, y: 752, width: 110, height: 48, ...DAY_ON_NOW.ipad, nudge: IPAD_DAY_NUDGE }),
  ];
}
