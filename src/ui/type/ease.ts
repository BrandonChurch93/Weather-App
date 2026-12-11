// The type's sizes inside a move between two layouts (fault 340; kit/spec/MOTION.md 9.3, Size to size): on one share
// of the move every size goes from what the layout left drew, in px of the frame, to what the layout arrived at draws,
// with no step in the frame the layout flips (title 22 to 24, value 15 to 17, the hero numeral 112 to 164).
//
// The CSS reads each size as a property of the layout's class (`--type-title`, `type.module.css`) times `--type-s`.
// A block inside the move wears these properties on itself, written in the arriving layout's own unit, so the same
// classes draw it and at share 1 the numbers are the table's, to the digit: the layout at rest.
//
// A part eased here is placed by the frame and is not scaled by it (the seam with src/ui/frame/slide.ts).

import { TYPE_ROLE_NAMES, TYPE_ROLES, type TypeLayout, type TypeRoleName } from './roles';
import { READING_PERCENT_GAP_PX, READING_UNIT_GAP_PX, UNIT_GAP_PX } from './settings';

const kebab = (name: string): string => name.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`);
/** The property a role's size is read from, as `css.ts` writes it. */
export const sizeProperty = (name: TypeRoleName): string => `--type-${kebab(name)}`;

/** What the type of a layout is multiplied by at the frame's scale `s`: on iPhone type never goes under the size given (`--type-s`). */
export function typeScale(layout: TypeLayout, s: number): number {
  return layout === 'iphone' ? Math.max(1, s) : s;
}

/** What the lengths of a word's shadow are multiplied by inside a move between two layouts; left out, 1 (the layout at rest). */
export const SHADE_SCALE_PROPERTY = '--type-shade';

/**
 * One side of the move: a layout and the scale the frame of the instant has under it. `rest` on the arriving side: the scale that layout has at
 * its own rest, where the move's end is a known size; the sizes then go straight to their px at that rest and never under both ends (LAB, one way).
 */
export interface TypeSide { layout: TypeLayout; s: number; rest?: number }

/** A size on the way, in the arriving layout's unit: `share` 0 draws the px the layout left drew, 1 the table's own number. */
export function easedSize(from: number, to: number, left: TypeSide, arrived: TypeSide, share: number): number {
  if (share >= 1) return to;
  const scale = typeScale(arrived.layout, arrived.s);
  const before = from * typeScale(left.layout, left.s);
  const after = to * typeScale(arrived.layout, arrived.rest ?? arrived.s);
  return (before + (after - before) * Math.max(0, share)) / scale;
}

/**
 * The properties a block wears inside a move between two layouts, for `style`: every role's size, its unit's size and
 * its line where the table has one, and the gaps before a unit. At `share` 1 (and where the two layouts are one) it is
 * empty: the block is drawn by the layout's class alone.
 */
export function easedType(left: TypeSide, arrived: TypeSide, share: number): Record<string, number> {
  const out: Record<string, number> = {};
  if (share >= 1 || left.layout === arrived.layout) return out;
  const ease = (from: number, to: number): number => easedSize(from, to, left, arrived, share);
  for (const name of TYPE_ROLE_NAMES) {
    const role = TYPE_ROLES[name];
    out[sizeProperty(name)] = ease(role.size[left.layout], role.size[arrived.layout]);
    if (role.unitSize) out[`${sizeProperty(name)}-unit`] = ease(role.unitSize[left.layout], role.unitSize[arrived.layout]);
    if (role.lineHeight) out[`${sizeProperty(name)}-line`] = ease(role.lineHeight[left.layout], role.lineHeight[arrived.layout]);
  }
  // LAB, scratch ("shadow's width eased"): the type's shadow is written in px times `--type-s`, the scale of the layout
  // drawn; a block that wears its own eased sizes kept its letters' px and lost its shadow's (iPad's layout at 0.33 of
  // its frame draws the 14 px shadow at 4.6 px). The shadow's lengths go on the same share as the sizes.
  out[SHADE_SCALE_PROPERTY] = ease(1, 1);
  out['--type-unit-gap'] = ease(UNIT_GAP_PX[left.layout], UNIT_GAP_PX[arrived.layout]);
  out['--type-reading-unit-gap'] = ease(READING_UNIT_GAP_PX[left.layout], READING_UNIT_GAP_PX[arrived.layout]);
  out['--type-reading-percent-gap'] = ease(READING_PERCENT_GAP_PX[left.layout], READING_PERCENT_GAP_PX[arrived.layout]);
  return out;
}
