// The page dots as one control (SCREENS 16, R33; D66): a row of dots, the lit one the page shown.
// One Tab stop. A tap goes to the next page and from the last back to the first; Left and Right move
// a page and stop at the ends. The name read aloud is the copy's ("Page 1 of 2"), handed in by the screen.
// `usePageSwipe` gives a screen the finger's sideways swipe for the same pages.

import { useRef, type KeyboardEvent, type PointerEvent } from 'react';
import { Press } from './Press';
import { PAGE_DOTS, pageAfter, pageForKey, swipeStep } from './pages';
import styles from './controls.module.css';

export interface PageDotsProps {
  s: number;
  /** How many pages. With one page nothing is drawn. */
  count: number;
  /** The page shown, counted from 0. */
  page: number;
  /** The name read aloud for the page shown, in the copy's words ("Page 1 of 2"). */
  spoken: string;
  onPage: (page: number) => void;
}

export function PageDots({ s, count, page, spoken, onPage }: PageDotsProps) {
  if (count < 2) return null;
  const side = PAGE_DOTS.dot * s;
  const onKey = (event: KeyboardEvent<HTMLElement>) => {
    const to = pageForKey(event.key, page, count);
    if (to === null) return;
    event.preventDefault();
    if (to !== page) onPage(to);
  };
  return (
    <span onKeyDown={onKey} style={{ display: 'inline-flex' }} data-pages={count} data-page={page}>
      <Press part="pages" spoken={spoken} onPress={() => onPage(page + 1 < count ? page + 1 : 0)} className={styles.word} style={{ gap: PAGE_DOTS.gap * s, height: side }}>
        {Array.from({ length: count }, (_, i) => (
          <span
            key={i}
            aria-hidden="true"
            data-dot={i === page ? 'lit' : ''}
            style={{ display: 'block', width: side, height: side, borderRadius: '50%', background: `rgb(255 255 255 / ${i === page ? PAGE_DOTS.litWhite : PAGE_DOTS.restWhite})` }}
          />
        ))}
      </Press>
    </span>
  );
}

export interface PageSwipe {
  onPointerDown: (event: PointerEvent<HTMLElement>) => void;
  onPointerUp: (event: PointerEvent<HTMLElement>) => void;
  onPointerCancel: () => void;
}

/** A finger's sideways swipe over a screen's paged part: spread the result on the part. A mouse does not swipe. */
export function usePageSwipe(s: number, page: number, count: number, onPage: (page: number) => void): PageSwipe {
  const from = useRef<{ id: number; x: number; y: number } | null>(null);
  return {
    onPointerDown: (event) => {
      from.current = event.pointerType === 'mouse' ? null : { id: event.pointerId, x: event.clientX, y: event.clientY };
    },
    onPointerUp: (event) => {
      const began = from.current;
      from.current = null;
      if (!began || began.id !== event.pointerId) return;
      const to = pageAfter(page, count, swipeStep(event.clientX - began.x, event.clientY - began.y, s));
      if (to !== page) onPage(to);
    },
    onPointerCancel: () => {
      from.current = null;
    },
  };
}
