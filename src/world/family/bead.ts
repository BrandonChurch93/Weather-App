// A plate is never empty (the lead's order of Dec 6, 2026, 12:44 AM MT, item 4: on the live page four of seven plates
// stood empty, since the family builds four codes of the 29).
//
// STAND-IN, named `unbuilt-code-bead`: every code of I01 to I29 the family has not built (and that has no stand-in of
// its own: see crescent.ts) draws one clear bead of the family's small glass over its plate, the same for all of them.
// It says nothing of the weather and it is not any icon of icons/platform; a code leaves it when its own make is built.
// Lit by light() alone: no inner light, no fire, no lamp (D91).
export const STAND_IN_UNBUILT_CODE_BEAD = true;

/** The 29 codes of the icon table (kit: I01 to I29). */
export const ALL_CODES: readonly string[] = Array.from({ length: 29 }, (_, n) => `I${String(n + 1).padStart(2, '0')}`);

/** The bead's radius as a share of the icon's span, its place from the icon's middle in shares of the span, and its rim's lines (the glass's own measure and the power that thins them). Starting numbers, by eye. */
export const BEAD = { radiusShare: 0.26, at: [0, -0.06, 0], rim: 30, rimThin: 6 } as const;
