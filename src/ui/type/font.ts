// The font is loaded before any frame is drawn, so no frame is ever drawn in
// a fallback font. `typeFontReady()` is what the app waits for.

import { FONT_FAMILY } from './settings';
import { TYPE_ROLES, TYPE_ROLE_NAMES } from './roles';

/** Every weight a role uses, lit weights among them, in rising order. */
export const TYPE_WEIGHTS: readonly number[] = [
  ...new Set(TYPE_ROLE_NAMES.flatMap((name) => [TYPE_ROLES[name].weight, TYPE_ROLES[name].litWeight ?? TYPE_ROLES[name].weight])),
].sort((a, b) => a - b);

/** The CSS font shorthand that asks for the family at one weight. */
export const fontRequest = (weight: number): string => `${weight} 16px '${FONT_FAMILY}'`;

/**
 * Resolves when the family is loaded and can draw every weight the roles
 * use. Rejects if the file did not load, so a capture stops instead of
 * drawing in a fallback font. The stylesheet of this folder (with its
 * @font-face rule) must be in the page first: importing `src/ui/type` does
 * that.
 */
export async function typeFontReady(fonts: FontFaceSet = document.fonts): Promise<void> {
  const loaded = await Promise.all(TYPE_WEIGHTS.map((weight) => fonts.load(fontRequest(weight))));
  const missing = TYPE_WEIGHTS.filter((weight, index) => loaded[index]!.length === 0 || !fonts.check(fontRequest(weight)));
  if (missing.length > 0) throw new Error(`The font ${FONT_FAMILY} did not load (weights ${missing.join(', ')}).`);
  await fonts.ready;
}
