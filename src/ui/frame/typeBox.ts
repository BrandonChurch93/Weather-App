// The width a line of type takes at most, for a part that states the box of its type (`ScreenPart.block`,
// src/ui/frame/shade.ts) where the box follows the words: a place name, a sentence, an hour's label. From the
// font's own advance widths (src/ui/type/width.ts), with no page to measure on, at the heavier of the two weights
// the table holds: every role on Now is 600 or lighter, and larger type is set tighter than the table's 14 px, so
// the number is the type's width or a little over it. The larger box is the safe side (the shade falls off over a
// quarter of the frame's short side); `tests/frame-checks.mjs` holds each stated box over the type as drawn.

import type { LayoutName } from '../layout/layout';
import { TYPE_ROLES, type TypeRoleName } from '../type/roles';
import { typeWidth } from '../type/width';

/** The most a line takes, in the unit `size` is in. An empty or absent line takes none. */
export function lineWide(text: string | undefined | null, size: number): number {
  return text ? typeWidth(text, size, 600) : 0;
}

/** A role's type size on a layout, reference px: Short and Glance are set in iPhone's type (Frame.tsx). */
export function roleSize(role: TypeRoleName, layout: LayoutName): number {
  return TYPE_ROLES[role].size[layout === 'desktop' || layout === 'ipad' ? layout : 'iphone'];
}

/** The most a line of a role takes on a layout, reference px. */
export function roleWide(text: string | undefined | null, role: TypeRoleName, layout: LayoutName): number {
  return lineWide(text, roleSize(role, layout));
}

/** The most a line of small capitals takes (the label role: capitals, its letters spread by the role's tracking), reference px. */
export function labelWide(text: string | undefined | null, layout: LayoutName): number {
  const size = roleSize('label', layout);
  return text ? lineWide(text.toUpperCase(), size) + (TYPE_ROLES.label.tracking ?? 0) * size * text.length : 0;
}

/**
 * How high the box of one line of type stands, as a share of its size, where the line has no stated line height
 * (MEASURED in the browser on the reading pages, Dec 6, 2026: 12 px type in 15, 15 in 19, 16 in 20, 17 in 20.5, 60 in 72). The
 * larger number is the safe side.
 */
export const LINE_HIGH = 1.3;

/** The box of one line of a role's type on a layout, reference px high. */
export function roleHigh(role: TypeRoleName, layout: LayoutName): number {
  return LINE_HIGH * roleSize(role, layout);
}
