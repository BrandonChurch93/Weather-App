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
import { LABEL_TRACKING_IPHONE_EM, READING_PERCENT_GAP_PX, READING_UNIT_GAP_PX, UNIT_GAP_PERCENT_PX, UNIT_GAP_PX } from './settings';

const kebab = (name: string): string => name.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`);
/** The property a role's size is read from, as `css.ts` writes it. */
export const sizeProperty = (name: TypeRoleName): string => `--type-${kebab(name)}`;

/** What the type of a layout is multiplied by at the frame's scale `s`: on iPhone type never goes under the size given (`--type-s`). */
export function typeScale(layout: TypeLayout, s: number): number {
  return layout === 'iphone' ? Math.max(1, s) : s;
}

/** One side of the move: a layout and the scale the frame of the instant has under it. */
export interface TypeSide { layout: TypeLayout; s: number }

/** A size on the way, in the arriving layout's unit: `share` 0 draws the px the layout left drew, 1 the table's own number. */
export function easedSize(from: number, to: number, left: TypeSide, arrived: TypeSide, share: number): number {
  if (share >= 1) return to;
  const scale = typeScale(arrived.layout, arrived.s);
  const before = from * typeScale(left.layout, left.s);
  const after = to * scale;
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
  out['--type-unit-gap'] = ease(UNIT_GAP_PX[left.layout], UNIT_GAP_PX[arrived.layout]);
  out['--type-unit-percent-gap'] = ease(UNIT_GAP_PERCENT_PX, UNIT_GAP_PERCENT_PX);
  out['--type-reading-unit-gap'] = ease(READING_UNIT_GAP_PX[left.layout], READING_UNIT_GAP_PX[arrived.layout]);
  out['--type-reading-percent-gap'] = ease(READING_PERCENT_GAP_PX[left.layout], READING_PERCENT_GAP_PX[arrived.layout]);
  // The label's letter spacing, in em of the size worn at this instant: its px go from the layout left's to the arrived one's
  // on the same share as the size does (0.05 em of 11 px on iPhone, 0.06 em of 12 px elsewhere).
  const label = TYPE_ROLES.label;
  const tracking = (layout: TypeLayout): number => (layout === 'iphone' ? LABEL_TRACKING_IPHONE_EM : label.tracking ?? 0);
  const before = label.size[left.layout] * typeScale(left.layout, left.s), after = label.size[arrived.layout] * typeScale(arrived.layout, arrived.s);
  const at = Math.max(0, share);
  out['--type-label-tracking'] = (tracking(left.layout) * before + (tracking(arrived.layout) * after - tracking(left.layout) * before) * at) / (before + (after - before) * at);
  return out;
}
