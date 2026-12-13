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

/**
 * The box of one line's letters as the browser sets it, px high: the face's rise and its fall, each to a whole px.
 * MEASURED on live pages, Dec 12 and 13, 2026: the feels line's 13 px type stands in 16, 18 and 20 px at text sizes
 * 1, 1.15 and 1.3; the label's 11 px in 14, 15 and 17.
 */
const FACE = { rise: 0.96875, fall: 0.2412, capital: 0.7275 } as const;
export const lettersHigh = (sizePx: number): number => Math.round(FACE.rise * sizePx) + Math.round(FACE.fall * sizePx);
/** A capital's height over the line it stands on, px (the face's own figure: 1490 of 2048 units). */
export const capitalsHigh = (sizePx: number): number => FACE.capital * sizePx;
