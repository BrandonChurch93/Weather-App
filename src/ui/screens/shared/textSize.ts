// The text size factor of R44 as a screen reads it while it places its parts (kit/spec/SCREENS.md, section 8): the
// type grows by it on the page (src/ui/type/), and a screen that lays words side by side asks here how wide they
// will stand, and holds a row's own factor lower where the row would not hold them (`textSizeIn`).
import { TEXT_SIZE_FACTOR, TEXT_SIZE_VARIABLE } from '../../type/settings';

/** The text size factor f of R44 as the root holds it now (src/app/textSize.ts); 1 where no page stands, as in capture. */
export function textSizeNow(): number {
  if (typeof document === 'undefined') return TEXT_SIZE_FACTOR.min;
  const f = Number.parseFloat(document.documentElement.style.getPropertyValue(TEXT_SIZE_VARIABLE));
  return Number.isFinite(f) ? Math.min(TEXT_SIZE_FACTOR.max, Math.max(TEXT_SIZE_FACTOR.min, f)) : TEXT_SIZE_FACTOR.min;
}

/**
 * The factor words `wide` at the factor 1 can grow by inside `room`: f where they fit at f, else the largest factor
 * under it at which they do, never under 1 (at 1 the row is the layout's own and is not this rule's to mend).
 */
export function textSizeIn(wide: number, room: number, f: number = textSizeNow()): number {
  if (f <= TEXT_SIZE_FACTOR.min || wide <= 0) return f;
  return Math.max(TEXT_SIZE_FACTOR.min, Math.min(f, room / wide));
}
