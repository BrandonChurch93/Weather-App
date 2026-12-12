// The marks set on an instrument (kit/spec/SCREENS.md, section 4): "N", "E",
// "S", "W" round the Wind ring, "LOW" and "HIGH" on the Pressure dial, the two
// times at the feet of the Sun arch. Each stands at a place given from the box
// the instrument is staged to (`camera.screens.<screen>.<layout>.box` of the
// config), so it sits on the object without reading the 3D picture.

import { limitUnder } from '../../frame/ink';
import { labelWide, roleHigh } from '../../frame/typeBox';
import type { ReactNode } from 'react';
import { loadConfig } from '../../../core/config';
import { instrumentFraming, SHARED_CAMERA_SCREEN } from '../../../scenes/instruments';
import { controlPlaces } from '../../controls/places';
import { typeClass } from '../../type';
import type { Across, FrameLayout, ScreenPart, ScreenProps, ValueName } from '../contract';
import { stagedOn, stagingNear, type Staged } from '../shared/staged';
import { SHORT_COLUMN } from './places';
import styles from './reading.module.css';

export type MarkLayout = 'desktop' | 'ipad' | 'iphone';

/**
 * The layout whose measured marks a frame takes: its own on the three reference layouts; on Short the reference
 * frame the stage draws it as (src/ui/screens/shared/staged.ts); none on Glance.
 */
export function markLayoutOf(frame: FrameLayout): MarkLayout | undefined {
  if (frame.layout === 'desktop' || frame.layout === 'ipad' || frame.layout === 'iphone') return frame.layout;
  return frame.layout === 'short' ? stagingNear(frame.W, frame.H) : undefined;
}

/**
 * Where one mark stands, in px of the reference frame, measured on the
 * approved picture of its screen and layout: `dx` and `dy` from the point of
 * the box named by `from`, to the edge of the word named by `edge` (its
 * middle in height).
 */
export interface MarkPlace {
  from: 'centre' | 'left foot' | 'right foot';
  dx: number;
  dy: number;
  edge: Across;
}

interface Box {
  x0: number;
  x1: number;
  y0: number;
  y1: number;
}

/** The box an instrument is staged to on a layout, or undefined where the config gives none. */
export function instrumentBox(screen: string, layout: string): Box | undefined {
  const screens = (loadConfig().camera as { screens?: Record<string, Record<string, { box?: Partial<Box> }>> }).screens;
  const box = screens?.[screen]?.[layout]?.box;
  if (!box || typeof box.x0 !== 'number' || typeof box.x1 !== 'number' || typeof box.y0 !== 'number' || typeof box.y1 !== 'number') return undefined;
  return { x0: box.x0, x1: box.x1, y0: box.y0, y1: box.y1 };
}

/** The point a mark hangs on, in px of the reference frame. */
export function markPoint(box: Box, place: MarkPlace): { x: number; y: number } {
  if (place.from === 'left foot') return { x: box.x0 + place.dx, y: box.y1 + place.dy };
  if (place.from === 'right foot') return { x: box.x1 + place.dx, y: box.y1 + place.dy };
  return { x: (box.x0 + box.x1) / 2 + place.dx, y: (box.y0 + box.y1) / 2 + place.dy };
}

export interface Mark {
  /** The end of the part's name: `own:mark-<id>`. */
  id: string;
  text: string;
  place: MarkPlace;
  lit?: boolean;
}

/**
 * The marks of an instrument as parts. They are type on a picture that is
 * already described aloud as one thing (section 9), so they are not read
 * again. Glance has no marks. Short takes the marks of the reference frame
 * the stage draws it as (`shortMarkParts`).
 */
/**
 * The room a mark keeps over the top of the tab pill on iPhone: the row of
 * pages stands 44 px over the pill (measured at 360 x 640 and 375 x 667) and
 * a part keeps 8 px clear of a control (section 9).
 */
export const MARKS_CLEAR_OF_TAB_PILL = 52;
/** Half the height of a mark's line of type. */
export const MARK_HALF_HEIGHT = 6;

/**
 * Short: a mark stands this many px of the frame further out from the instrument's middle than its measured
 * place scaled down, since the picture is drawn smaller there and the type is not. START: no page of the kit
 * gives it; chosen on live stills at 704 x 396, 852 x 393 and 667 x 375.
 */
export const SHORT_MARK_OUT = 4;
/** Short: the room a mark keeps from a control, from the text column and from the frame's edge (section 9). */
export const SHORT_MARK_CLEAR = 8;
/** Short: half the tab pill's width, MEASURED on a live still at 704 x 396 (232 px wide, centred). */
export const SHORT_PILL_HALF = 116;

/** The box of a mark's ink on a Short frame, px of the frame. */
export function shortMarkBox(frame: FrameLayout, screen: string, mark: Mark): { x: number; y: number; width: number; height: number } | null {
  // The reading pages share one camera, framed on Short by the Wind ring's box (src/scenes/instruments.ts), so
  // every instrument's reference picture lies on the frame by that one framing.
  return stagedMarkBox(frame, stagedOn(frame, SHARED_CAMERA_SCREEN), SHORT_MARK_OUT, screen, mark);
}

/**
 * The instruments' picture on a phone lower than the reference frame: the stage's own framing there (src/scenes/instruments.ts,
 * `instrumentFraming`: the picture smaller, in the room between the facts and the hour chart), or null on every other frame.
 */
export function phoneStaged(frame: FrameLayout): Staged | null {
  if (frame.layout !== 'iphone') return null;
  const framing = instrumentFraming(loadConfig(), { layout: 'iphone', width: frame.W, height: frame.H });
  return framing ? { as: 'iphone', scale: framing.scale, x: (n) => n * framing.scale + framing.shiftX, y: (n) => n * framing.scale + framing.shiftY } : null;
}

/** The box of a mark's ink where the picture is laid by a framing of the stage's, px of the frame; `out` as `SHORT_MARK_OUT`. */
export function stagedMarkBox(frame: FrameLayout, staged: Staged, push: number, screen: string, mark: Mark): { x: number; y: number; width: number; height: number } | null {
  const box = instrumentBox(screen, staged.as);
  if (!box) return null;
  const point = markPoint(box, mark.place);
  const centre = { x: (box.x0 + box.x1) / 2, y: (box.y0 + box.y1) / 2 };
  // Pushed out along the side it stands on: a side mark sideways, a top or foot mark up or down.
  const sideways = mark.place.edge !== 'centre';
  const out = { x: sideways ? Math.sign(point.x - centre.x) * push : 0, y: sideways ? 0 : Math.sign(point.y - centre.y) * push };
  const width = labelWide(mark.text, frame.layout);
  const height = roleHigh('label', frame.layout);
  const x = staged.x(point.x) + out.x - (mark.place.edge === 'centre' ? width / 2 : mark.place.edge === 'right' ? width : 0);
  return { x, y: staged.y(point.y) + out.y - height / 2, width, height };
}

/** Short: true where every mark stands inside the frame, right of the text column and clear of the controls. */
export function shortMarksFit(frame: FrameLayout, screen: string, marks: readonly Mark[]): boolean {
  const controls = controlPlaces(frame, 'wind', true);
  const clear = SHORT_MARK_CLEAR;
  const boxes: { x0: number; x1: number; y0: number; y1: number }[] = [];
  if (controls.tabPill) boxes.push({ x0: controls.tabPill.x - SHORT_PILL_HALF, x1: controls.tabPill.x + SHORT_PILL_HALF, y0: controls.tabPill.y, y1: controls.tabPill.y + controls.tabPill.height });
  if (controls.searchButton) boxes.push({ x0: controls.searchButton.x, x1: controls.searchButton.x + (controls.searchButton.width ?? 0), y0: controls.searchButton.y, y1: controls.searchButton.y + controls.searchButton.height });
  return marks.every((mark) => {
    const at = shortMarkBox(frame, screen, mark);
    if (at === null) return false;
    if (at.x < frame.margin + SHORT_COLUMN + clear || at.x + at.width > frame.W - clear) return false;
    if (at.y < clear || at.y + at.height > frame.H - clear) return false;
    return boxes.every((box) => at.x + at.width + clear <= box.x0 || at.x - clear >= box.x1 || at.y + at.height + clear <= box.y0 || at.y - clear >= box.y1);
  });
}

/** Short: the marks at the places the stage's framing gives them, all of them or none. */
function shortMarkParts({ frame }: ScreenProps, screen: string, marks: readonly Mark[]): ScreenPart[] {
  if (marks.length === 0 || !shortMarksFit(frame, screen, marks)) return [];
  return framedMarkParts(marks, (mark) => shortMarkBox(frame, screen, mark)!);
}

/**
 * A phone lower than the reference frame: the marks at the places the stage's framing gives them, pushed out by the share the
 * picture is smaller (the type is not smaller), all of them or none: none where one would leave the frame's sides.
 */
function phoneMarkParts(frame: FrameLayout, staged: Staged, screen: string, marks: readonly Mark[]): ScreenPart[] {
  const push = SHORT_MARK_OUT * (1 - staged.scale / frame.s);
  const boxes = marks.map((mark) => stagedMarkBox(frame, staged, push, screen, mark));
  if (boxes.some((at) => at === null || at.x < 0 || at.x + at.width > frame.W)) return [];
  return framedMarkParts(marks, (mark) => boxes[marks.indexOf(mark)]!);
}

function framedMarkParts(marks: readonly Mark[], boxOf: (mark: Mark) => { x: number; y: number; width: number; height: number }): ScreenPart[] {
  return marks.map((mark): ScreenPart => {
    const at = boxOf(mark);
    // Hung as on the reference layouts: by the edge the picture was measured to, at the middle of its height.
    const edge = mark.place.edge;
    const content: ReactNode = (
      <span className={`${styles.mark} ${typeClass('label', { lit: mark.lit === true })}`} aria-hidden="true" data-mark={mark.id} data-lit={mark.lit === true ? '' : undefined}>
        {mark.text}
      </span>
    );
    return { name: `own:mark-${mark.id}`, at: { x: at.x + (edge === 'centre' ? at.width / 2 : edge === 'right' ? at.width : 0), y: at.y + at.height / 2, space: 'frame', from: ['left', 'top'], hang: [edge, 'middle'] }, block: { width: at.width, height: at.height, limit: limitUnder(mark.lit === true ? 'label.lit' : 'label') }, content };
  });
}

/**
 * Whether one of the values a picture is the figure of has come. The marks of a screen stand on the world's body (the
 * letters on Wind's ring, LOW and HIGH on Pressure's domes); where no weather is known and not one of those values came
 * the stage leaves the body out (src/scenes/settings.ts, `NO_WEATHER`), and the marks go with it. SEEN by the stage's
 * builder, Dec 12, 2026, 2:40 PM MT, on a Live Desktop page with the forecast's host cut: N, E, S and W in the air, no ring.
 */
export function figureCame(values: Pick<ScreenProps['values'], 'get'>, names: readonly ValueName[]): boolean {
  return names.some((name) => {
    const raw = values.get(name)?.raw;
    return raw !== undefined && raw !== null;
  });
}

/**
 * Whether the stage leaves a screen's body out: a page on Live data where not one of the values the body is the figure
 * of came. A page on Showcase data, and a bare page with no word of its data, stage from the config's own figures as
 * ever, and the marks stay on them. The stage asks the kind too (`noWeatherKnown`: no kind in the address or the
 * values); the screen has no config to ask it with, and the kind comes with the forecast the body's values come with.
 */
export function bodyLeftOut(props: { address: { data?: string }; values: Pick<ScreenProps['values'], 'get'> }, reads: readonly ValueName[]): boolean {
  return props.address.data === 'live' && !figureCame(props.values, reads);
}

export function markParts(props: ScreenProps, screen: string, marks: readonly Mark[]): ScreenPart[] {
  const { frame } = props;
  if (frame.layout === 'short') return shortMarkParts(props, screen, marks);
  if (frame.layout !== 'desktop' && frame.layout !== 'ipad' && frame.layout !== 'iphone') return [];
  const box = instrumentBox(screen, frame.layout);
  if (!box) return [];
  // On a phone lower than the reference frame the picture is laid smaller, between the facts and the hour chart, and the marks go with it.
  const phone = phoneStaged(frame);
  if (phone) return phoneMarkParts(frame, phone, screen, marks);
  // On a phone shorter than the reference frame the marks would stand in the row of pages and the
  // tab pill; there the marks are left out, all of them, so the ring never carries three of four.
  if (frame.bands !== null) {
    const floor = frame.bands.tabPillTop - MARKS_CLEAR_OF_TAB_PILL;
    if (marks.some((mark) => frame.y(markPoint(box, mark.place).y, 'top') + frame.px(MARK_HALF_HEIGHT) > floor)) return [];
  }
  return marks.map((mark): ScreenPart => {
    const point = markPoint(box, mark.place);
    const content: ReactNode = (
      <span className={`${styles.mark} ${typeClass('label', { lit: mark.lit === true })}`} aria-hidden="true" data-mark={mark.id} data-lit={mark.lit === true ? '' : undefined}>
        {mark.text}
      </span>
    );
    // The box of its type, for the scene's shade (`block`, contract.ts): one line of small capitals, hung as the mark is.
    return { name: `own:mark-${mark.id}`, at: { x: point.x, y: point.y, from: ['centre', 'middle'], hang: [mark.place.edge, 'middle'] }, block: { width: labelWide(mark.text, frame.layout), height: roleHigh('label', frame.layout), limit: limitUnder(mark.lit === true ? 'label.lit' : 'label') }, content };
  });
}
