// Screen 2, Tonight (kit/spec/SCREENS.md 4): the title block and the labelled
// points above the ribbon. The ribbon and the hour sculptures are the world's.
// The points are not controls.
import { useEffect, useRef, useState } from 'react';
import { copy } from '../copy';
import type { ScreenDefinition, ScreenPart, ScreenProps } from './contract';
import { Point } from './shared/Point';
import { TITLE_ROWS, titleBlock } from './shared/TitleBlock';
import { hourOfDay } from './shared/words';

type Size = 'desktop' | 'ipad' | 'iphone';

/** Which hours are labelled: NOW, then every second hour on Desktop and iPad, every third on iPhone. */
const HOURS: Record<Size, readonly number[]> = {
  desktop: [0, 2, 4, 6, 8, 10, 12, 14, 16],
  ipad: [0, 2, 4, 6, 8, 10, 12, 14, 16],
  iphone: [0, 5, 8, 11, 14],
};

/** Where each point's type stands, reference px: centre x and the label's top, as the approved pictures set them above the ribbon. */
const POINTS: Record<Size, readonly (readonly [number, number])[]> = {
  desktop: [[116, 311], [287, 335], [457, 375], [608, 375], [747, 375], [890, 375], [1036, 359], [1173, 304], [1313, 251]],
  ipad: [[99, 316], [244, 338], [388, 374], [504, 362], [629, 362], [756, 362], [875, 357], [993, 310], [1112, 264]],
  iphone: [[55, 411.5], [128, 443.5], [206, 452.5], [276, 432.5], [343, 372.5]],
};
const BLOCK: Record<Size, readonly [number, number]> = { desktop: [50, 124], ipad: [44, 118], iphone: [20, 120] };
const WIDTH: Record<Size, number> = { desktop: 72, ipad: 72, iphone: 56 };

/**
 * R16, the travelling label: the band round the ribbon in which a pointer shows it (from `above` px over a
 * label's top to `below` px under it, reference px; the ribbon lies under the labels), and how long it stays
 * after the pointer leaves: 2 beats, half a bar. The band's two numbers are START: no picture shows a pointer.
 */
export const TRAVEL = { above: 8, below: 96, stayBars: 0.5 } as const;

/** One labelled point of the ribbon in px of the frame: its hour, its centre x and its label's top. */
export interface RibbonPoint {
  k: number;
  x: number;
  y: number;
}

/**
 * The whole hour under a pointer at (x, y) and where its label stands, or null outside the band. The hours
 * between two labelled points lie evenly between them, as the ribbon runs.
 */
export function travelAt(points: readonly RibbonPoint[], x: number, y: number, s: number): RibbonPoint | null {
  if (points.length < 2) return null;
  let i = 0;
  while (i < points.length - 2 && x > points[i + 1]!.x) i += 1;
  const a = points[i]!;
  const b = points[i + 1]!;
  const perHour = (b.x - a.x) / (b.k - a.k);
  const k = Math.floor(a.k + (x - a.x) / perHour + 0.5);
  if (k < points[0]!.k || k > points[points.length - 1]!.k) return null;
  // The segment the snapped hour lies in (a pointer just past a point snaps back onto it).
  let j = 0;
  while (j < points.length - 2 && k > points[j + 1]!.k) j += 1;
  const from = points[j]!;
  const to = points[j + 1]!;
  const share = (k - from.k) / (to.k - from.k);
  const at = { k, x: from.x + (to.x - from.x) * share, y: from.y + (to.y - from.y) * share };
  return y >= at.y - TRAVEL.above * s && y <= at.y + TRAVEL.below * s ? at : null;
}

/**
 * The travelling label itself. It listens on the page and takes no pointer of its own, so the ribbon under it
 * stays the scene's. An hour that already has a label gains only its chance of rain.
 */
function Travel({ props, points, width }: { props: ScreenProps; points: readonly RibbonPoint[]; width: number }) {
  const { frame, values, time } = props;
  const origin = useRef<HTMLSpanElement>(null);
  const [at, setAt] = useState<{ point: RibbonPoint; leftAt: number | null } | null>(null);
  const live = useRef({ points, s: frame.s, bars: time.motionBars });
  live.current = { points, s: frame.s, bars: time.motionBars };
  useEffect(() => {
    const move = (event: PointerEvent): void => {
      const box = origin.current?.getBoundingClientRect();
      if (!box) return;
      const now = live.current;
      const point = travelAt(now.points, event.clientX - box.left, event.clientY - box.top, now.s);
      setAt((was) => {
        if (point) return was && was.leftAt === null && was.point.k === point.k ? was : { point, leftAt: null };
        return was && was.leftAt === null ? { point: was.point, leftAt: now.bars } : was;
      });
    };
    const leave = (): void => setAt((was) => (was && was.leftAt === null ? { point: was.point, leftAt: live.current.bars } : was));
    const lift = (event: PointerEvent): void => {
      if (event.pointerType === 'touch') leave();
    };
    document.addEventListener('pointermove', move);
    document.addEventListener('pointerdown', move);
    document.addEventListener('pointerup', lift);
    document.addEventListener('pointercancel', leave);
    document.documentElement.addEventListener('pointerleave', leave);
    return () => {
      document.removeEventListener('pointermove', move);
      document.removeEventListener('pointerdown', move);
      document.removeEventListener('pointerup', lift);
      document.removeEventListener('pointercancel', leave);
      document.documentElement.removeEventListener('pointerleave', leave);
    };
  }, []);

  const shown = at && (at.leftAt === null || (time.motionBars >= at.leftAt && time.motionBars - at.leftAt < TRAVEL.stayBars)) ? at.point : null;
  const label = shown ? values.get(`hour[${shown.k}].label`) : undefined;
  const temp = shown ? (shown.k === 0 ? values.get('now.temp') : values.get(`hour[${shown.k}].temp`)) : undefined;
  const pop = shown && shown.k > 0 ? values.get(`hour[${shown.k}].pop`) : undefined;
  const fixed = shown ? points.some((point) => point.k === shown.k) : false;
  return (
    <span ref={origin} data-travel={shown ? shown.k : undefined} aria-hidden="true" style={{ position: 'absolute', left: 0, top: 0, width: 0, height: 0, pointerEvents: 'none' }}>
      {shown && label && temp && !(fixed && !pop) ? (
        <span style={{ position: 'absolute', left: shown.x - width / 2, top: shown.y, width, display: 'flex', justifyContent: 'center', whiteSpace: 'nowrap' }}>
          <Point frame={frame} label={label.text} value={temp.text} third={pop?.text} lit hide={fixed} />
        </span>
      ) : null}
    </span>
  );
}

/** R15: "Tonight" when the nearest whole hour is from 4 PM to 3 AM, "Today" from 4 AM to 3 PM. */
function titleWord(props: ScreenProps): string {
  const first = props.values.get('hour[1].label');
  const hour = first ? hourOfDay(first.text) : null;
  return hour !== null && hour >= 4 && hour <= 15 ? copy.title.today : copy.title.tonight;
}

function parts(props: ScreenProps): ScreenPart[] {
  const { frame, values } = props;
  const layout = frame.layout;
  if (layout === 'short' || layout === 'glance') {
    return titleBlock(props, { x: frame.margin, y: frame.top + frame.px(layout === 'short' ? 56 : 0), space: 'frame' }, TITLE_ROWS.iphone, titleWord(props), layout === 'short' ? 'tonight.summary' : null);
  }
  const out = titleBlock(props, { x: BLOCK[layout][0], y: BLOCK[layout][1] }, TITLE_ROWS[layout], titleWord(props), 'tonight.summary');
  if (props.state.bare) return out;
  const ribbon: RibbonPoint[] = [];
  HOURS[layout].forEach((k, i) => {
    if (k >= values.count('hour')) return;
    const label = values.get(`hour[${k}].label`);
    const temp = k === 0 ? values.get('now.temp') : values.get(`hour[${k}].temp`);
    const at = POINTS[layout][i];
    if (!label || !temp || !at) return;
    ribbon.push({ k, x: frame.x(at[0]), y: frame.y(at[1]) });
    out.push({
      name: `hour:${k}`,
      group: 'hours',
      at: { x: at[0], y: at[1], width: WIDTH[layout], hang: ['centre', 'top'] },
      content: <Point frame={frame} label={label.text} value={temp.text} lit={k === 0} />,
    });
  });
  // R16: the travelling label, over the points. It is no control and takes no pointer.
  if (ribbon.length >= 2) {
    out.push({
      name: 'own:travel',
      at: { x: 0, y: 0, space: 'frame' },
      content: <Travel props={props} points={ribbon} width={frame.px(WIDTH[layout])} />,
    });
  }
  return out;
}

const tonight: ScreenDefinition = {
  route: 'tonight',
  title: copy.screen.tonight,
  standIn: false,
  parts,
};

export default tonight;
