// What Search rows and Places cells read beyond one place's values: the
// rows of Search (`result[i].*`), the values of another place the set holds
// (`of`), and whether the rows are the places last opened. Each is absent
// until the value map gives it, and then its part is left out.
import type { Value, Values } from '../contract';

interface More {
  of?(place: string): Values | undefined;
  recent?: boolean;
  get(name: string): Value | undefined;
  ids(of: string): readonly string[];
}
const more = (values: Values): More => values as unknown as More;

/** A value by a name the contract does not list yet: `result[0].name`, `now.condition_short`. */
export const read = (values: Values, name: string): Value | undefined => more(values).get(name);

/** The values of a saved place, by its id; the place in view answers for itself. */
export const placeValues = (values: Values, place: string): Values | undefined => more(values).of?.(place);

/** True when the rows of Search are the places last opened (R31). */
export const isRecent = (values: Values): boolean => more(values).recent === true;

export interface ResultRow {
  /** The place the row opens. */
  place: string;
  name: Value;
  state?: Value;
  temp?: Value;
}

/** The rows of Search, six at most, in the order the value map gives them. A row with no name is not a row. */
export function resultRows(values: Values): ResultRow[] {
  const out: ResultRow[] = [];
  for (let i = 0; i < 6; i += 1) {
    const name = read(values, `result[${i}].name`);
    if (!name) break;
    const place = more(values).ids('result')[i];
    if (place === undefined) break;
    out.push({ place, name, state: read(values, `result[${i}].state`), temp: read(values, `result[${i}].temp`) });
  }
  return out;
}
