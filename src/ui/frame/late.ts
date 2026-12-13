// Numbers that land late (kit/PROGRESS.md O20, D222): the interface's half. The runtime says how the page's clock
// has taken the values of the state in view (`Runtime.late(address)` of src/capture/drawn.ts): until their beat the
// world is staged without them, so the screen is drawn without them too, as it stood before they came; from the
// beat the numbers cross over by `share`, 0 to 1 over 1 beat. Pure: no DOM, no clock.

import type { Values } from '../screens/contract';

/** What the interface reads of the runtime's answer. */
export interface LateRead {
  /** False until the values' beat has come. */
  taken: boolean;
  /** From the beat: 0 to 1 over 1 beat. */
  share: number;
  /**
   * Row 573 (the data's line, Dec 13, 2026; src/data/fadeLive.ts): a changed answer of a state already on the screen.
   * The values as they stood before it; left out, the screen before is the one without values (`valuesBefore`).
   */
  before?: Values;
}

/** Never late: taken, whole. A frame in capture, and a state whose values were on hand when the page met it. */
export const NEVER_LATE: LateRead = { taken: true, share: 1 };

/** The runtime's answer as the interface reads it; anything that is not that answer (a runtime without the call) is never late. */
export function lateRead(answer: unknown): LateRead {
  if (typeof answer !== 'object' || answer === null) return NEVER_LATE;
  const { taken, share } = answer as { taken?: unknown; share?: unknown };
  if (typeof taken !== 'boolean') return NEVER_LATE;
  if (!taken) return { taken: false, share: 0 };
  return { taken: true, share: typeof share === 'number' && Number.isFinite(share) ? Math.min(1, Math.max(0, share)) : 1 };
}

/**
 * How much of each of the two pictures is drawn: `before`, the screen without the state's values; `numbers`, the
 * screen with them. Not taken: the first alone. Taken: the two cross by the share. Whole: the second alone.
 */
export function lateShares(late: LateRead): { before: number; numbers: number } {
  if (!late.taken) return { before: 1, numbers: 0 };
  // Row 573: two screens that hold the same words but for the ones that changed. Both stand whole; the parts that
  // changed carry the cross themselves (`partCross`), so a word both hold never dips.
  if (late.before && late.share < 1) return { before: 1, numbers: 1 };
  return { before: 1 - late.share, numbers: late.share };
}

/**
 * Row 573, the lead's D1157 of Dec 13, 2026: NEVER TWO READABLE VALUES AT ONCE. Of a part that changed, how much of
 * the one that stood (`before`) and of the new one (`numbers`) is drawn at a share of the cross: the old goes out whole
 * in the first half, the new comes in the second, and the lesser of the two is 0 at every share. (The first form
 * laid the new over the old, both whole at the half: Pressure read "30.103" for half a second.)
 */
export function partCross(share: number): { before: number; numbers: number } {
  const at = Math.min(1, Math.max(0, share));
  return { before: Math.max(0, 1 - 2 * at), numbers: Math.max(0, 2 * at - 1) };
}

/** Whether two things a part is made of draw the same: read as plain data, a handler is no difference, a set of values is told apart by which it is. */
function sameDrawn(a: unknown, b: unknown, deep = 0): boolean {
  if (Object.is(a, b)) return true;
  if (typeof a !== typeof b) return false;
  if (typeof a === 'function') return true;
  if (typeof a !== 'object' || a === null || b === null || deep > 24) return false;
  if (Array.isArray(a) || Array.isArray(b)) return Array.isArray(a) && Array.isArray(b) && a.length === b.length && a.every((one, i) => sameDrawn(one, b[i], deep + 1));
  const x = a as Record<string, unknown>;
  const y = b as Record<string, unknown>;
  if (typeof x.get === 'function' || a instanceof Map || a instanceof Set) return false;
  const keys = Object.keys(x).filter((key) => !key.startsWith('_'));
  return keys.length === Object.keys(y).filter((key) => !key.startsWith('_')).length && keys.every((key) => key in y && sameDrawn(x[key], y[key], deep + 1));
}

/** Row 573: the names of the parts that are not the same in the screen that stood and in the new one, or stand in one of them alone. */
export function partsChanged(stood: readonly { name: string }[], now: readonly { name: string }[]): ReadonlySet<string> {
  const before = new Map(stood.map((part) => [part.name, part]));
  const changed = new Set<string>();
  for (const part of now) {
    const was = before.get(part.name);
    if (was === undefined || !sameDrawn(was, part)) changed.add(part.name);
    before.delete(part.name);
  }
  for (const name of before.keys()) changed.add(name);
  return changed;
}

/** The state a screen stands in while its values have not come (SCREENS.md 5), where the values name no other. */
export const STATE_BEFORE = 'loading';

/** The values the screen before is drawn from: the answer that stood (row 573), else the state without its values. */
export function valuesStood(late: LateRead | null | undefined, values: Values): Values {
  return late?.before ?? valuesBefore(values);
}

/**
 * The values as the screen had them before the state's own came: no value by name, no hour, day, city or storm, no
 * stamp; the saved places and the rows of Search stay (they are the device's and the typed text's, not the state's),
 * and so do the mode, the recorded day and whether location is on. The state is the one the values name, else `loading`.
 */
export function valuesBefore(values: Values): Values {
  const kept = (of: string): boolean => of === 'place' || of === 'result';
  return {
    ...values,
    get: () => undefined,
    count: (of) => (kept(of) ? values.count(of) : 0),
    ids: (of) => (kept(of) ? values.ids(of) : []),
    of: () => undefined,
    step: () => undefined,
    updated: () => undefined,
    state: values.state ?? STATE_BEFORE,
    instantMs: null,
  };
}
