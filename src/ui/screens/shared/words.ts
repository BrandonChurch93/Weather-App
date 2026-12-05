// Words of a value that is already written. Nothing here formats a number:
// each function only cuts or swaps the unit words of `src/ui/copy.ts`.
import { copy } from '../../copy';

const UNITS: readonly string[] = [copy.unit.speed, copy.unit.inches, copy.unit.miles, copy.unit.feet, copy.unit.am, copy.unit.pm];

/** "9 mph" gives "9" and "mph"; "71%" gives "71" and "%"; "8:30 PM" gives "8:30" and "PM"; "64°" stays whole. */
export function splitUnit(text: string): { number: string; unit: string; percent: boolean } {
  if (text.endsWith(copy.unit.percent)) return { number: text.slice(0, -copy.unit.percent.length), unit: copy.unit.percent, percent: true };
  for (const unit of UNITS) {
    if (text.endsWith(` ${unit}`)) return { number: text.slice(0, -unit.length - 1), unit, percent: false };
  }
  return { number: text, unit: '', percent: false };
}

/** The number alone of a written value: "17 mph" gives "17". */
export const numberOf = (text: string): string => splitUnit(text).number;

/** "In 48 minutes" gives "In 48 min": the long unit word swapped for the short one of row 51. */
export const shortMinutes = (text: string): string => text.replace(` ${copy.unit.minutes}`, ` ${copy.unit.min}`);

/** The sentences of a written note, one to a line: "Sun breaking through." then "Rainbow in the eastern sky." */
export const sentences = (text: string): string[] => text.split(/(?<=\.)\s+/).filter((line) => line !== '');

/** A temperature without its sign of degrees, for a spoken sentence that says the word: "64°" gives "64". */
export const bare = (text: string): string => text.replace(copy.unit.degree, '');
