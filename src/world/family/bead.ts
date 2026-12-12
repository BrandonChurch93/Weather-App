// A plate is never empty (the lead's order of Dec 6, 2026, 12:44 AM MT, item 4: on the live page four of seven plates
// stood empty, since the family builds four codes of the 39; and fault 92, the lead's order of 1:31 AM MT: the codes
// are 39, I01 to I39, kit/00-README.md line 94 and kit/06-ASSETS.md; the list here had stopped at I29).
//
// STAND-IN, named `unbuilt-code-bead`: every code of I01 to I39 the family has not built (and that has no stand-in of
// its own: see crescent.ts) draws one clear bead of the family's small glass over its plate, the same for all of them.
// It says nothing of the weather and it is not any icon of icons/platform; a code leaves it when its own make is built.
// Lit by light() alone: no inner light, no fire, no lamp (D91).
//
// Since Dec 11, 2026 (Brandon's order: the missing parts first) the plates and pillars draw the small things' own make of such a code in the bead's place
// (index.ts, `createIconsDrawer`: the guest), so the bead is drawn nowhere a visitor sees; the flag still names which codes take that road (`makeOf`).
//
// Dec 11, 2026, 4:38 PM MT (the lead's order of 4:04 PM MT, D516: each code its own body): the row is closed code by code. I20, I27, I25 and I16 are the family's own now (settings.ts: RAINS, FLAKE, FOG,
// WIND, BOW); 14 codes are left on this road: I21 to I24, I26, I28 to I36.
// 5:05 PM MT: I21, I24, I28 and I29 too (settings.ts: BLIZZARD, FREEZE, HAZE, SMOKE); 10 codes are left on this road: I22, I23, I26, I30 to I36.
// 5:35 PM MT: I30, I31, I32 and I33 too (settings.ts: DUST, HOT, COLD, THERMO, TORNADO); 6 codes are left on this road: I22, I23, I26, I34, I35, I36.
// 6:10 PM MT: the last six too, I22, I23, I26, I34, I35 and I36 (settings.ts: RAINS, WINDY_CLOUD, SPIRAL, CURTAIN). NO CODE IS LEFT ON THIS ROAD: all 39 are the family's own, so the row is closed and the
// flag is down. The bead's numbers and the guest's road in index.ts stay for a code the kit may add; nothing a visitor sees takes them.
export const STAND_IN_UNBUILT_CODE_BEAD = false;

/** How many icon codes the kit has (kit/00-README.md line 94: I01 to I39; kit/06-ASSETS.md: 39 files `icon-I01` to `icon-I39`). The data has no list of them to read: src/data/ names them one by one in its rules. */
export const CODE_COUNT = 39;
/** The 39 codes of the icon table, I01 to I39. */
export const ALL_CODES: readonly string[] = Array.from({ length: CODE_COUNT }, (_, n) => `I${String(n + 1).padStart(2, '0')}`);

/** The bead's radius as a share of the icon's span, its place from the icon's middle in shares of the span, and its rim's lines (the glass's own measure and the power that thins them). Starting numbers, by eye. */
export const BEAD = { radiusShare: 0.26, at: [0, -0.06, 0], rim: 30, rimThin: 6 } as const;
