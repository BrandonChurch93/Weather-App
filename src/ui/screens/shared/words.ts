// Words of a value that is already written. Nothing here formats a number:
// each function only cuts or swaps the unit words of `src/ui/copy.ts`.
import { copy, joined } from '../../copy';

const UNITS: readonly string[] = [copy.unit.speed, copy.unit.inches, copy.unit.miles, copy.unit.feet, copy.unit.am, copy.unit.pm];

/**
 * The number and the unit of a value that is already written, for every screen: "9 mph" gives "9" and "mph";
 * "71%" gives "71" and "%"; "8:30 PM" gives "8:30" and "PM". Nothing is formatted: the two halves are the
 * characters of the text. A text with no unit comes back whole with the unit empty: "64°", "Gentle breeze";
 * so does one whose words before the unit are not one number: "Under 1 mi", "14 h 58 min".
 */
export function splitUnit(text: string): { number: string; unit: string; percent: boolean } {
  const whole = { number: text, unit: '', percent: false };
  const percent = text.endsWith(copy.unit.percent);
  const unit = percent ? copy.unit.percent : UNITS.find((word) => text.endsWith(` ${word}`));
  if (unit === undefined) return whole;
  const number = text.slice(0, -unit.length).trimEnd();
  return /[0-9]$/.test(number) && !number.includes(' ') ? { number, unit, percent } : whole;
}

/** The number alone of a written value: "17 mph" gives "17". */
export const numberOf = (text: string): string => splitUnit(text).number;

/** "In 48 minutes" gives "In 48 min": the long unit word swapped for the short one of row 51. */
export const shortMinutes = (text: string): string => text.replace(` ${copy.unit.minutes}`, ` ${copy.unit.min}`);

/** The sentences of a written note, one to a line: "Sun breaking through." then "Rainbow in the eastern sky." */
export const sentences = (text: string): string[] => text.split(/(?<=\.)\s+/).filter((line) => line !== '');

/** A temperature without its sign of degrees, for a spoken sentence that says the word: "64°" gives "64". */
export const bare = (text: string): string => text.replace(copy.unit.degree, '');

/** A written sentence block on two lines: the last sentence alone on the second, as SCREENS.md 4 sets each one. */
export function twoLines(text: string): string[] {
  const all = sentences(text);
  return all.length < 2 ? all : [all.slice(0, -1).join(' '), all[all.length - 1]!];
}

/** The hour of the day a written hour names, 0 to 23: "8 PM" gives 20, "12 AM" gives 0. Null when it is not an hour. */
export function hourOfDay(text: string): number | null {
  const found = /^(\d{1,2})(?::\d{2})?\s/.exec(text);
  if (!found) return null;
  const late = text.endsWith(copy.unit.pm);
  if (!late && !text.endsWith(copy.unit.am)) return null;
  return (Number(found[1]) % 12) + (late ? 12 : 0);
}

/** Joins the written pieces that are there with the separator: a piece with no value takes its separator with it. */
export const present = (...pieces: readonly (string | undefined | null)[]): string => joined(...pieces.filter((piece): piece is string => typeof piece === 'string' && piece !== ''));

/** A whole hour as a clock time: "11 PM" gives "11:00 PM". A time that already carries minutes stays as it is. */
export function onTheHour(hour: string): string {
  return hour.replace(/^(\d{1,2})(\s)/, '$1:00$2');
}
