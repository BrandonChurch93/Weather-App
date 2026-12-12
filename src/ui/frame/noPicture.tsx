// The line the page says when no picture can be drawn (no WebGL2): it stands where the picture would, at the middle
// of the frame, in the page's own type, on nothing. Where the screen's own words stand at the middle (Tonight's
// hours, a panel of text) it stands in the nearest row that is free of them; where no row is free it is left out.

import { useLayoutEffect, useRef } from 'react';
import { typeClass } from '../type';
import styles from './Frame.module.css';

/** The clear distance kept between the line and any other words or control, CSS px: across, and up and down. */
export const NO_PICTURE_CLEAR = { across: 16, down: 10 } as const;
/** The step of the search for a free row, CSS px. */
const STEP = 2;

/** A span taken on the y axis. */
export type Taken = readonly [top: number, bottom: number];

/**
 * The y of the middle of the free row nearest to `middle` for a line `high` px high, between `least` and `most`
 * (the row's own middle may not leave them); null where no row is free. Pure: the frame's effect hands it what it measured.
 */
export function freeRow(taken: readonly Taken[], high: number, middle: number, least: number, most: number): number | null {
  const free = (y: number) => y >= least && y <= most && taken.every(([top, bottom]) => y + high / 2 <= top || y - high / 2 >= bottom);
  for (let away = 0; middle - away >= least || middle + away <= most; away += STEP) {
    if (free(middle - away)) return middle - away;
    if (free(middle + away)) return middle + away;
  }
  return null;
}

export function NoPicture({ words, left, width, top, bottom }: { words: string; left: number; width: number; top: number; bottom: number }) {
  const ref = useRef<HTMLParagraphElement>(null);
  // After every laying of the frame: the screen's words are where they are only once the page has laid them.
  useLayoutEffect(() => {
    const line = ref.current;
    const root = line?.parentElement;
    if (!line || !root) return;
    const frame = root.getBoundingClientRect();
    const range = document.createRange();
    range.selectNodeContents(line);
    const own = range.getBoundingClientRect();
    if (own.width === 0) return;
    const taken: Taken[] = [];
    const take = (rect: DOMRect) => {
      if (rect.width === 0 || rect.height === 0) return;
      if (rect.right <= own.left - NO_PICTURE_CLEAR.across || rect.left >= own.right + NO_PICTURE_CLEAR.across) return;
      taken.push([rect.top - frame.top - NO_PICTURE_CLEAR.down, rect.bottom - frame.top + NO_PICTURE_CLEAR.down]);
    };
    const seen = (element: Element) => (typeof element.checkVisibility === 'function' ? element.checkVisibility({ opacityProperty: true, visibilityProperty: true }) : true);
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      const parent = node.parentElement;
      if (!parent || line.contains(node) || !node.textContent?.trim() || !seen(parent)) continue;
      const of = document.createRange();
      of.selectNodeContents(node);
      for (const rect of of.getClientRects()) take(rect);
    }
    for (const control of root.querySelectorAll('button, input, nav, [data-control]')) if (seen(control)) take(control.getBoundingClientRect());
    const y = freeRow(taken, own.height, frame.height / 2, top + own.height / 2, frame.height - bottom - own.height / 2);
    line.style.top = y === null ? '' : `${y}px`;
    line.style.visibility = y === null ? 'hidden' : '';
  });
  return (
    <p ref={ref} className={`${typeClass('body')} ${styles.noPicture}`} style={{ left, width }} data-no-picture="" role="status">{words}</p>
  );
}
