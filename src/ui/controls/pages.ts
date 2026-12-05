// Pages inside a screen (SCREENS R33: "A sideways swipe, the page dots, and the Left and Right keys
// change page"): the arithmetic, pure. The drawn dots are in PageDots.tsx.

/**
 * The least travel of a finger that counts as a swipe, CSS px of a reference frame, scaled by s.
 * START: SCREENS gives 24 px for the swipe between places on Now ("24 px is a starting number", R50)
 * and no figure of its own for pages; the same figure serves both until one is measured.
 */
export const SWIPE_LEAST_PX = 24;

/** The page dots of iPhone 16. MEASURED on the approved picture (1179 x 2556, 3 px to 1): two dots 6 px
 *  wide, 8 px between them (x 186.7 to 192.7 and 200.7 to 206.7), centred on x 196.5 and y 765.5; the lit one
 *  95% white (242 of 255), the other 40% (102 of 255). */
export const PAGE_DOTS = { dot: 6, gap: 8, litWhite: 0.95, restWhite: 0.4 } as const;

/** One page on from a swipe: a finger that went left asks for the next page (+1), right for the one before (-1);
 *  0 when the travel is short of the least, or more up and down than sideways. */
export function swipeStep(acrossPx: number, downPx: number, s = 1): -1 | 0 | 1 {
  if (Math.abs(acrossPx) < SWIPE_LEAST_PX * s || Math.abs(acrossPx) <= Math.abs(downPx)) return 0;
  return acrossPx < 0 ? 1 : -1;
}

/** The page after a step. Pages do not wrap: at the first and the last the page stays. */
export function pageAfter(page: number, count: number, step: number): number {
  return Math.min(Math.max(0, count - 1), Math.max(0, page + step));
}

/** The page a key asks for, or null when the key is not a page key: Left and Right one page, Home and End the ends. */
export function pageForKey(key: string, page: number, count: number): number | null {
  if (key === 'ArrowRight') return pageAfter(page, count, 1);
  if (key === 'ArrowLeft') return pageAfter(page, count, -1);
  if (key === 'Home') return 0;
  if (key === 'End') return Math.max(0, count - 1);
  return null;
}

/** How many pages hold `items` things at `perPage` to a page (at least one page). */
export function pageCount(items: number, perPage: number): number {
  return Math.max(1, Math.ceil(items / Math.max(1, perPage)));
}
