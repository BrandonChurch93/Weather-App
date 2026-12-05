// R44 (kit/spec/SCREENS.md, section 8): with the device's text size raised, type is multiplied by
// f = the device's base text size divided by 16 px, held between 1.0 and 1.3. The app writes f on the root as
// the type's property (`--f`); the type's classes read it (src/ui/type/). Never in capture, where a frame is its
// address alone: f is 1 there.

import { TEXT_SIZE_FACTOR, TEXT_SIZE_VARIABLE } from '../ui/type/settings';

/** The size a browser gives text when the device's setting has not been raised, in CSS px. */
export const BASE_TEXT_PX = 16;

/** f for a base text size in CSS px. Anything that is not a size reads as 1. */
export function textSizeFactor(basePx: number): number {
  if (!Number.isFinite(basePx) || basePx <= 0) return TEXT_SIZE_FACTOR.min;
  return Math.min(TEXT_SIZE_FACTOR.max, Math.max(TEXT_SIZE_FACTOR.min, basePx / BASE_TEXT_PX));
}

/**
 * Reads the root's own text size (the device's, since no rule of the app sets one) and writes f on the root.
 * `capture` true writes 1. Gives f back.
 */
export function writeTextSize(root: HTMLElement, capture: boolean): number {
  const f = capture ? TEXT_SIZE_FACTOR.min : textSizeFactor(Number.parseFloat(getComputedStyle(root).fontSize));
  root.style.setProperty(TEXT_SIZE_VARIABLE, String(f));
  return f;
}
