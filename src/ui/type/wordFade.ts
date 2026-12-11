// LAB, scratch: "shadow with its letters" (the lead's ruling of 2:03 AM MT, Dec 10, 2026; fault 340, the ring's hour
// words that fade in place in a move between two sizes). A shadow never reads before its word: a dark patch under
// pale letters is refused on any ground. So the shadow's share is the letters' share times SHADOW_AHEAD, capped at 1:
// whole when the letters stand at 0.8, 0.42 at a third, nothing with no letters. Coming in is the same read backwards.
//
// The frame fades a part by its opacity, which takes the letters and their shadow down together. The shadow is put
// ahead by a gain on its own share alone (`--type-shade-gain`, read by the type's one shadow in type.module.css and by
// the ring's near shadow in hourWords.tsx): opacity times gain is the curve. The letters' colour is not touched, and
// with no gain written (every part at rest, every other part in a move) the shadow is the table's. Arithmetic alone.

/** The shadow's share over the letters' share while a word fades, capped at 1 (the lead's one line). */
export const SHADOW_AHEAD = 1.25;

const clamp = (value: number): number => Math.min(1, Math.max(0, value));

/** How much of the letters' shadow, and of the scene's shade under the word's block, is seen when the letters are at `share`. */
export function shadeShown(share: number): number {
  return Math.min(1, clamp(share) * SHADOW_AHEAD);
}

/** What the shadow's own share is multiplied by on a part whose opacity is `share`, so that the two together are `shadeShown`. */
export function shadeGain(share: number): number {
  const letters = clamp(share);
  return letters > 0 ? shadeShown(letters) / letters : SHADOW_AHEAD;
}

/** The custom property the shares of a word's shadow are multiplied by; left out, 1. */
export const SHADE_GAIN_VARIABLE = '--type-shade-gain';

/** The parts whose words fade this way: the ring's hours, in this layout's form or the form of the layout left, and the word NOW. */
export const wordFades = (name: string): boolean => /^(was:)?hour:/.test(name) || name === 'own:now-mark';

/** What a part named `name` wears beside its opacity while it fades at `share` inside a move between two sizes; null for any other part. */
export function wordFadeStyle(name: string, share: number): Record<string, number> | null {
  return wordFades(name) && share < 1 ? { [SHADE_GAIN_VARIABLE]: Math.round(shadeGain(share) * 10000) / 10000 } : null;
}
