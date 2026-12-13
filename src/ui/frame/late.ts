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
  // Row 573: two screens that hold the same words but for the ones that changed. The new comes whole over the old in
  // the first half, the old goes under it in the second: a word both hold never dips, a changed one crosses.
  if (late.before) return { before: Math.min(1, 2 - 2 * late.share), numbers: Math.min(1, 2 * late.share) };
  return { before: 1 - late.share, numbers: late.share };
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
