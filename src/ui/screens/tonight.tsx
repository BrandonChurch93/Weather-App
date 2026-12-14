// Screen 2, Tonight (kit/spec/SCREENS.md 4): the title block and the labelled
// points above the ribbon. The ribbon and the hour sculptures are the world's.
// The points are not controls.
import { useEffect, useRef, useSyncExternalStore } from 'react';
import { copy } from '../copy';
import { limitUnder } from '../frame/ink';
import { labelWide, roleHigh, roleWide } from '../frame/typeBox';
import type { ScreenDefinition, ScreenPart, ScreenProps } from './contract';
import { Point } from './shared/Point';
import { TITLE_ROWS, titleBlock } from './shared/TitleBlock';
import { hourOfDay, twoLines } from './shared/words';
import { moved } from './shared/move';
import { pictureParts } from './shared/picture';
import { ribbonName } from './shared/pictureNames';
import { stagedOn } from './shared/staged';
import { textSizeNow } from './shared/textSize';
import { loadConfig } from '../../core/config';
import { tubeLine, tubeTempNames } from '../../scenes/tonight/line';
import { tonightHoursIn } from '../../scenes/tonight/window';

type Size = 'desktop' | 'ipad' | 'iphone';

/** Which hours are labelled: NOW, then every second hour on Desktop and iPad, every third on iPhone. */
const HOURS: Record<Size, readonly number[]> = {
  desktop: [0, 2, 4, 6, 8, 10, 12, 14, 16],
  ipad: [0, 2, 4, 6, 8, 10, 12, 14, 16],
  iphone: [0, 5, 8, 11, 14],
};

/** Where each point's type stands, reference px: centre x and the label's top, as the approved pictures set them above the ribbon. */
export const POINTS: Record<Size, readonly (readonly [number, number])[]> = {
  desktop: [[116, 312], [287, 336], [457, 375.5], [608, 375.5], [747, 375.5], [890, 375.5], [1036, 359.5], [1173, 304], [1313, 251]],
  ipad: [[99.5, 317.5], [245.5, 338.5], [388, 374.5], [504.5, 362.5], [629.5, 362.5], [756.5, 362.5], [875.5, 357.5], [993, 310], [1112, 264.5]],
  iphone: [[55, 412.5], [128, 444.5], [206, 452.5], [276, 433.5], [343, 372.5]],
};
/**
 * A point's label rides with its tube (a line of the small things' builder, Dec 12, 2026; src/scenes/tonight/line.ts): on a night
 * whose temperatures are not the pictures', the tube under an hour stands by that hour's temperature and its label keeps the
 * pictures' room over it. `liftOf`: how far over the pictures' place each label stands, reference px (all 0 on the showcase night).
 */
const liftOf = (size: Size, values: ScreenProps['values']): readonly number[] =>
  tubeLine(size, tubeTempNames(size).map((name) => { const raw = values.get(name)?.raw; return typeof raw === 'number' ? raw : null; })).lift;
const pointAt = (size: Size, i: number, lift: readonly number[]): readonly [number, number] | undefined => {
  const at = POINTS[size][i];
  return at ? [at[0], at[1] - (lift[i] ?? 0)] : undefined;
};
/** The room between a point's label and its temperature, px of the reference frame, as the approved pictures 02 measure by the type's ink. */
export const POINT_GAP: Record<Size, number> = { desktop: 5.5, ipad: 5.5, iphone: 3.5 };
const sizeOf = (frame: ScreenProps['frame']): Size => (frame.layout === 'desktop' || frame.layout === 'ipad' ? frame.layout : 'iphone');
const BLOCK: Record<Size, readonly [number, number]> = { desktop: [50, 124], ipad: [44, 118], iphone: [20, 120] };
const WIDTH: Record<Size, number> = { desktop: 72, ipad: 72, iphone: 56 };
/** The least room a point's type keeps from the window's edge on a phone, px. START: no picture is narrower than its points. */
export const POINT_EDGE = 4;
/**
 * How far a point's type moves in from over its point so its lines stay whole in the window, frame px; 0 where it has
 * its room. FOUND Dec 14, 2026 by the frame seat on a phone 320 wide: the last hour's type was cut by the window's
 * right edge and the first stood on its left edge. `x`: the point's centre; `wide`: the widest line of its type.
 */
export function pointIn(x: number, wide: number, W: number): number {
  const half = wide / 2 + POINT_EDGE;
  return 2 * half > W ? W / 2 - x : Math.max(half - x, 0) + Math.min(W - half - x, 0);
}
/** `pointIn` for a point's lines at the text size now, on a phone; the type's widths are the most they take. */
const movedIn = (frame: ScreenProps['frame'], x: number, label: string, value: string, third?: string): number =>
  frame.layout === 'iphone' ? pointIn(x, Math.max(labelWide(label, 'iphone'), roleWide(value, 'value', 'iphone'), roleWide(third, 'chanceOfRain', 'iphone')) * textSizeNow() * frame.s, frame.W) : 0;

/**
 * R16, the travelling label: the band round the ribbon in which a pointer shows it (from `above` px over a
 * label's top to `below` px under it, reference px; the ribbon lies under the labels), and how long it stays
 * after the pointer leaves: 2 beats, half a bar. A labelled point whose type the travelling label would cross
 * (nearer than `apart` px across, the widest label's 40 px and 8 px clear, and `tall` px up or down, a label
 * of three lines) is not drawn while it shows. All four numbers are START: no picture shows a pointer.
 */
export const TRAVEL = { above: 8, below: 96, stayBars: 0.5, apart: 48, tall: 64 } as const;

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

/** True when the travelling label at `shown` would cross the type of the labelled point `point` (not its own hour's). */
export function crossed(shown: RibbonPoint | null, point: RibbonPoint, s: number): boolean {
  if (!shown || shown.k === point.k) return false;
  return Math.abs(shown.x - point.x) < TRAVEL.apart * s && Math.abs(shown.y - point.y) < TRAVEL.tall * s;
}

/** Where the travelling label is and, once the pointer has left, the motion time it left at. One Tonight is drawn at a time. */
interface Travelling {
  point: RibbonPoint;
  leftAt: number | null;
}
let travelling: Travelling | null = null;
const told = new Set<() => void>();
const listen = (changed: () => void): (() => void) => {
  told.add(changed);
  return () => void told.delete(changed);
};
const readTravelling = (): Travelling | null => travelling;
const noTravelling = (): Travelling | null => null;
function setTravelling(next: (was: Travelling | null) => Travelling | null): void {
  const to = next(travelling);
  if (to === travelling) return;
  travelling = to;
  told.forEach((changed) => changed());
}
/** The hour the label shows at this motion time, or null: while the pointer is on the ribbon and 2 beats after. */
function shownAt(at: Travelling | null, bars: number): RibbonPoint | null {
  return at && (at.leftAt === null || (bars >= at.leftAt && bars - at.leftAt < TRAVEL.stayBars)) ? at.point : null;
}

/** A labelled point: it gives way while the travelling label stands across it. */
function Fixed({ props, point, label, value }: { props: ScreenProps; point: RibbonPoint; label: string; value: string }) {
  const at = useSyncExternalStore(listen, readTravelling, noTravelling);
  const away = crossed(shownAt(at, props.time.motionBars), point, props.frame.s);
  return (
    <span data-away={away ? '' : undefined} style={away ? { visibility: 'hidden' } : undefined}>
      <Point frame={props.frame} label={label} value={value} lit={point.k === 0} gap={POINT_GAP[sizeOf(props.frame)]} />
    </span>
  );
}

/**
 * The travelling label itself. It listens on the page and takes no pointer of its own, so the ribbon under it
 * stays the scene's. An hour that already has a label gains only its chance of rain.
 */
function Travel({ props, points, width, labelled }: { props: ScreenProps; points: readonly RibbonPoint[]; width: number; labelled?: readonly number[] }) {
  const { frame, values, time } = props;
  const origin = useRef<HTMLSpanElement>(null);
  const at = useSyncExternalStore(listen, readTravelling, noTravelling);
  const live = useRef({ points, s: frame.s, bars: time.motionBars });
  live.current = { points, s: frame.s, bars: time.motionBars };
  useEffect(() => {
    const moveTo = (clientX: number, clientY: number): void => {
      const box = origin.current?.getBoundingClientRect();
      if (!box) return;
      const now = live.current;
      const point = travelAt(now.points, clientX - box.left, clientY - box.top, now.s);
      setTravelling((was) => {
        if (point) return was && was.leftAt === null && was.point.k === point.k ? was : { point, leftAt: null };
        return was && was.leftAt === null ? { point: was.point, leftAt: now.bars } : was;
      });
    };
    const leave = (): void => setTravelling((was) => (was && was.leftAt === null ? { point: was.point, leftAt: live.current.bars } : was));
    // A finger is followed by its touch events: a browser that takes the touch for a pan ends the pointer's own
    // events after the first move, and the label would stop under a finger that is still on the ribbon.
    const move = (event: PointerEvent): void => {
      if (event.pointerType !== 'touch') moveTo(event.clientX, event.clientY);
    };
    const finger = (event: TouchEvent): void => {
      const touch = event.touches[0];
      if (touch) moveTo(touch.clientX, touch.clientY);
    };
    const quiet = { passive: true } as const;
    document.addEventListener('pointermove', move);
    document.addEventListener('pointerdown', move);
    document.addEventListener('touchstart', finger, quiet);
    document.addEventListener('touchmove', finger, quiet);
    document.addEventListener('touchend', leave);
    document.addEventListener('touchcancel', leave);
    document.documentElement.addEventListener('pointerleave', leave);
    return () => {
      document.removeEventListener('pointermove', move);
      document.removeEventListener('pointerdown', move);
      document.removeEventListener('touchstart', finger);
      document.removeEventListener('touchmove', finger);
      document.removeEventListener('touchend', leave);
      document.removeEventListener('touchcancel', leave);
      document.documentElement.removeEventListener('pointerleave', leave);
      setTravelling(() => null);
    };
  }, []);

  const shown = shownAt(at, time.motionBars);
  const label = shown ? values.get(`hour[${shown.k}].label`) : undefined;
  const temp = shown ? (shown.k === 0 ? values.get('now.temp') : values.get(`hour[${shown.k}].temp`)) : undefined;
  const pop = shown && shown.k > 0 ? values.get(`hour[${shown.k}].pop`) : undefined;
  // Short leaves out a label that would cross the title block (`labelled`): there the travelling label gives the hour whole.
  const fixed = shown ? (labelled ? labelled.includes(shown.k) : points.some((point) => point.k === shown.k)) : false;
  return (
    <span ref={origin} data-travel={shown ? shown.k : undefined} aria-hidden="true" style={{ position: 'absolute', left: 0, top: 0, width: 0, height: 0, pointerEvents: 'none' }}>
      {shown && label && temp && !(fixed && !pop) ? (
        <span style={{ position: 'absolute', left: shown.x + movedIn(frame, shown.x, label.text, temp.text, pop?.text) - width / 2, top: shown.y, width, display: 'flex', justifyContent: 'center', whiteSpace: 'nowrap' }}>
          <Point frame={frame} label={label.text} value={temp.text} third={pop?.text} lit hide={fixed} gap={POINT_GAP[sizeOf(frame)]} />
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

/**
 * Short: the room between the title and the sentence beside it, and the room a point's type keeps from the title
 * block's type. START: no page of the kit gives them; chosen on live stills at 852 x 393 and 667 x 375.
 */
export const SHORT_ASIDE_GAP = 24;
export const SHORT_TEXT_CLEAR = 4;

interface Ink {
  x0: number;
  x1: number;
  y0: number;
  y1: number;
}
/** The box of a part's type on the frame, px, for a part placed from the frame's top left. */
const inkOf = (part: ScreenPart): Ink | null =>
  part.block ? { x0: part.at.x + (part.block.x ?? 0), x1: part.at.x + (part.block.x ?? 0) + (part.block.width ?? 0), y0: part.at.y + (part.block.y ?? 0), y1: part.at.y + (part.block.y ?? 0) + (part.block.height ?? 0) } : null;

function laid(props: ScreenProps): ScreenPart[] {
  const { frame, values } = props;
  const layout = frame.layout;
  if (layout === 'short' || layout === 'glance') {
    const origin = { x: frame.margin, y: frame.top + frame.px(layout === 'short' ? 56 : 0), space: 'frame' } as const;
    const block = titleBlock(props, origin, TITLE_ROWS.iphone, titleWord(props), layout === 'short' ? 'tonight.summary' : null);
    if (layout === 'glance' || props.state.bare) return block;
    // Short: the ribbon's first points stand where the sentence would under the title, so the sentence stands beside
    // the title, its last line on the place line's row, where the frame is wide enough for it; else under, as before.
    const titled = block.find((part) => part.name === 'title');
    const summary = values.get('tonight.summary');
    const out = block.map((part): ScreenPart => {
      if (part.name !== 'headline' || !titled?.block || !part.block || !summary) return part;
      // The title block's lines and the sentence's grow with the text size (R44): the sentence begins after them as they stand.
      const f = textSizeNow();
      const x = origin.x + (titled.block.width ?? 0) * f + SHORT_ASIDE_GAP * frame.s;
      if (x + (part.block.width ?? 0) * f > frame.W - frame.margin) return part;
      return { ...part, at: { ...part.at, x, y: origin.y + (TITLE_ROWS.iphone.place - (twoLines(summary.text).length - 1) * TITLE_ROWS.iphone.step) * frame.s } };
    });
    const text = out.map(inkOf).filter((ink): ink is Ink => ink !== null);
    const labelled: number[] = [];
    // Short: the labelled points of the staging the stage draws the ribbon in, at the iPhone sizes. A point's type keeps
    // its foot where the picture's stands over the ribbon, so the larger type grows upward and not onto the hour's icon.
    const staged = stagedOn(frame, 'tonight');
    const as = staged.as;
    const high = (on: Size | 'short') => roleHigh('label', on) + POINT_GAP[on === 'short' ? 'iphone' : on] + roleHigh('value', on);
    // The widest label's 40 px and 8 px clear (TRAVEL.apart): the nearest two points of the least Short frame stand 55 px apart.
    const width = TRAVEL.apart * frame.s;
    const ribbon: RibbonPoint[] = [];
    const lift = liftOf(as, values);
    HOURS[as].forEach((k, i) => {
      if (k >= values.count('hour')) return;
      const label = values.get(`hour[${k}].label`);
      const temp = k === 0 ? values.get('now.temp') : values.get(`hour[${k}].temp`);
      const at = pointAt(as, i, lift);
      if (!label || !temp || !at) return;
      const point = { k, x: staged.x(at[0]), y: staged.y(at[1] + high(as)) - high('short') * frame.s };
      ribbon.push(point);
      // A point whose type would cross the title block's is not written: the words stay whole, and the travelling label gives the hour.
      const half = (Math.max(labelWide(label.text, 'short'), roleWide(temp.text, 'value', 'short')) * frame.s) / 2 + SHORT_TEXT_CLEAR;
      const ink = { x0: point.x - half, x1: point.x + half, y0: point.y - 2 - SHORT_TEXT_CLEAR, y1: point.y + high('short') * frame.s + SHORT_TEXT_CLEAR };
      if (text.some((box) => box.x0 < ink.x1 && ink.x0 < box.x1 && box.y0 < ink.y1 && ink.y0 < box.y1)) return;
      labelled.push(k);
      out.push({
        name: `hour:${k}`,
        group: 'hours',
        at: { x: point.x, y: point.y, width, space: 'frame', hang: ['centre', 'top'] },
        block: { y: -2, height: 2 + roleHigh('label', 'short') + roleHigh('value', 'short'), limit: limitUnder(k === 0 ? 'label.lit' : 'label', 'value') },
        content: <Fixed props={props} point={point} label={label.text} value={temp.text} />,
      });
    });
    if (ribbon.length >= 2) out.push({ name: 'own:travel', at: { x: 0, y: 0, space: 'frame' }, content: <Travel props={props} points={ribbon} width={width} labelled={labelled} /> });
    return out;
  }
  const out = titleBlock(props, { x: BLOCK[layout][0], y: BLOCK[layout][1] }, TITLE_ROWS[layout], titleWord(props), 'tonight.summary');
  if (props.state.bare) return out;
  const ribbon: RibbonPoint[] = [];
  const lift = liftOf(layout, values);
  // LAB (the stage seat's cell, with the screens seat's yes of 3:11 PM MT, Dec 14, 2026; lands nowhere): an hour's words move in with
  // its sculpture (`tonightHoursIn`), so they stand over it on a window narrower than the pictures'; every move is 0 on the pictures' sizes.
  const hoursIn = layout === 'iphone' ? tonightHoursIn(loadConfig(), { layout, width: frame.W, height: frame.H }) : [];
  HOURS[layout].forEach((k, i) => {
    if (k >= values.count('hour')) return;
    const label = values.get(`hour[${k}].label`);
    const temp = k === 0 ? values.get('now.temp') : values.get(`hour[${k}].temp`);
    const at = pointAt(layout, i, lift);
    if (!label || !temp || !at) return;
    const point = { k, x: frame.x(at[0], 'centre'), y: frame.y(at[1], 'middle') };
    ribbon.push(point);
    out.push({
      name: `hour:${k}`,
      group: 'hours',
      at: { x: at[0] + ((hoursIn[i] ?? 0) + movedIn(frame, point.x + (hoursIn[i] ?? 0), label.text, temp.text)) / frame.s, y: at[1], width: WIDTH[layout], from: ['centre', 'middle'], hang: ['centre', 'top'] },
      // The box of its type, for the scene's shade (`block`, contract.ts): a label's line over a value's, from 2 px over the point.
      block: { y: -2, height: 2 + roleHigh('label', layout) + roleHigh('value', layout), limit: limitUnder(k === 0 ? 'label.lit' : 'label', 'value') },
      content: <Fixed props={props} point={point} label={label.text} value={temp.text} />,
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

/** The page's parts, and with numbers to show, the ribbon's name read aloud over the box it is staged to (SCREENS 9). */
function parts(props: ScreenProps): ScreenPart[] {
  const out = laid(props);
  return props.state.bare ? out : [...out, ...pictureParts(props.frame, 'tonight', ribbonName(props.values))];
}

const tonight: ScreenDefinition = {
  route: 'tonight',
  title: copy.screen.tonight,
  standIn: false,
  parts,
};

export default moved(tonight);
