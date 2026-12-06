/**
 * The instant a recorded day gives the clock (kit/spec/DATA.md 1.3, line 48: "world time is the instant in the
 * manifest and nothing else"; "An id with no folder is ignored and logged, and the app runs as if it were not given").
 *
 * Three hands can answer, in this order:
 *   1. the manifest's own instant, when the value source holds it;
 *   2. nothing, when the value source has refused the day: the clock then stands where it would with no `recorded`
 *      at all (the showcase moment, or the kind's own instant);
 *   3. the instant written in the id's digits (`20261205T0639Z`), read until the source has answered, and always
 *      where no source is handed.
 *
 * The source is known to have refused when it is asked for the day's values and answers with values, while it holds
 * no manifest for the id: it has fallen back to the set beneath (src/data/source.ts, `keyOf`).
 */
export interface RecordedAsked {
  /** The id in the address: the name of the day's folder. */
  id: string;
  /** The manifest's instant as the value source holds it (ISO, UTC), or null. */
  held: string | null;
  /** True when the value source answers for this address although it holds no manifest for the id. */
  refused: boolean;
}

/** The form of a recorded day's id: its instant, UTC, written without separators. */
const ID_FORM = /^(\d{4})(\d{2})(\d{2})T(\d{2})(\d{2})Z$/;

/** The instant written in a recorded day's id (ISO, UTC), or null where the id is not of that form. */
export function instantInId(id: string): string | null {
  const parts = ID_FORM.exec(id);
  return parts ? `${parts[1]}-${parts[2]}-${parts[3]}T${parts[4]}:${parts[5]}:00Z` : null;
}

/** The instant the clock takes from a recorded day (ISO, UTC), or null: the clock then stands as if `recorded` were not given. */
export function recordedClock(asked: RecordedAsked): string | null {
  if (asked.held) return asked.held;
  if (asked.refused) return null;
  return instantInId(asked.id);
}
