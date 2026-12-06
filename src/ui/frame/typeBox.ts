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
