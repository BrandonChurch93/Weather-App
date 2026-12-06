// The ground an ink may stand on (kit/spec/SCREENS.md 8, Legibility over any sky; the lead's order of 8:24 AM MT,
// Dec 6, 2026). 4.5 to 1 needs the ground's relative luminance to be at most the ink's limit; the scene's soft
// shade brings a block's ground down to the limit the block carries and no further (kit/03-METHOD.md, part 15).
//
// ONE TABLE, read by every part that hands a block (`block.limit` of src/ui/screens/contract.ts): no screen types
// one of these numbers. A part names the inks its type is drawn in, by the type's own roles or by a share of
// white, and carries the strictest row among them.
//
// An ink the table has no row for (the pictures' own shares of ruling D213: 0.88, 0.86, 0.82) takes the row of the
// next ink under it, the stricter one, so every limit handed is one of the five and none is looser than the
// arithmetic allows.

import { TYPE_ROLES, type TypeRoleName } from '../type/roles';
import { PICTURE_WHITE } from '../type/settings';

/** SCREENS 8: the largest relative luminance of the ground under each ink for 4.5 to 1, from white down. */
export const INK_LIMITS = [
  { white: 1, limit: 0.183 },
  { white: 0.85, limit: 0.141 },
  { white: 0.76, limit: 0.115 },
  { white: 0.74, limit: 0.109 },
  { colour: '#9ad6ff', limit: 0.099 },
] as const;

/** The limit of white type: what a block carries that states no other. */
export const SHADE_LIMIT_WHITE: number = INK_LIMITS[0].limit;
/** The strictest row of the table. */
const STRICTEST: number = Math.min(...INK_LIMITS.map((row) => row.limit));

/**
 * One ink of a part's type: a role of the type's table (`'label'`), a role lit (`'label.lit'`), the unit beside a
 * large reading (`'reading.unit'`), or a share of white (a named setting of src/ui/type/settings.ts). An ink that
 * is not there (`null`, `false`, `undefined`: "no chance of rain in this hour") is passed over.
 */
export type Ink = TypeRoleName | `${TypeRoleName}.lit` | 'reading.unit' | number | null | undefined | false;

/** The share of white a role is drawn at, as `typeCss()` writes it; the role's colour where it has one. */
export function inkOfRole(name: TypeRoleName, lit = false): number | string {
  const role = TYPE_ROLES[name];
  if (role.colour !== undefined) return role.colour;
  if (lit && role.litWhite !== undefined) return role.litWhite;
  return (PICTURE_WHITE as Partial<Record<TypeRoleName, number>>)[name] ?? role.white;
}

/** The row of one ink: a colour's own row; a share's own row, or the row of the next share under it. */
export function limitOfInk(ink: number | string): number {
  if (typeof ink === 'string') {
    for (const row of INK_LIMITS) if ('colour' in row && row.colour === ink.toLowerCase()) return row.limit;
    return STRICTEST;
  }
  for (const row of INK_LIMITS) if ('white' in row && ink >= row.white - 1e-9) return row.limit;
  return STRICTEST;
}

/** The limit a block carries: the strictest of its inks' rows. No ink named: white's. */
export function limitUnder(...inks: readonly Ink[]): number {
  let limit = SHADE_LIMIT_WHITE;
  for (const ink of inks) {
    if (ink === null || ink === undefined || ink === false) continue;
    let read: number | string;
    if (typeof ink === 'number') read = ink;
    else if (ink === 'reading.unit') read = TYPE_ROLES.reading.unitWhite ?? TYPE_ROLES.reading.white;
    else if (ink.endsWith('.lit')) read = inkOfRole(ink.slice(0, -4) as TypeRoleName, true);
    else read = inkOfRole(ink as TypeRoleName);
    limit = Math.min(limit, limitOfInk(read));
  }
  return limit;
}
