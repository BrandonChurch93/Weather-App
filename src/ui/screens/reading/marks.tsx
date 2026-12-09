// The marks set on an instrument (kit/spec/SCREENS.md, section 4): "N", "E",
// "S", "W" round the Wind ring, "LOW" and "HIGH" on the Pressure dial, the two
// times at the feet of the Sun arch. Each stands at a place given from the box
// the instrument is staged to (`camera.screens.<screen>.<layout>.box` of the
// config), so it sits on the object without reading the 3D picture.

import { limitUnder } from '../../frame/ink';
import { labelWide, roleHigh } from '../../frame/typeBox';
import type { ReactNode } from 'react';
import { loadConfig } from '../../../core/config';
import { typeClass } from '../../type';
import type { Across, ScreenPart, ScreenProps } from '../contract';
import styles from './reading.module.css';

export type MarkLayout = 'desktop' | 'ipad' | 'iphone';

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
 * again. Short and Glance have no staged box and so no marks.
 */
/**
 * The room a mark keeps over the top of the tab pill on iPhone: the row of
 * pages stands 44 px over the pill (measured at 360 x 640 and 375 x 667) and
 * a part keeps 8 px clear of a control (section 9).
 */
export const MARKS_CLEAR_OF_TAB_PILL = 52;
/** Half the height of a mark's line of type. */
export const MARK_HALF_HEIGHT = 6;

export function markParts({ frame }: ScreenProps, screen: string, marks: readonly Mark[]): ScreenPart[] {
  if (frame.layout !== 'desktop' && frame.layout !== 'ipad' && frame.layout !== 'iphone') return [];
  const box = instrumentBox(screen, frame.layout);
  if (!box) return [];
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
