// The cells of Places as the screen places them, for the stage (`WorldFormat.places`, ruling D256 i 2; the seam
// agreed with the stage's builder): each cell's box in CSS px of the frame, so the world's bases stand clear of the
// cells' type on every layout and width. From the screen's own parts, so the two cannot part. Pure: no DOM, no clock.

import type { ScreenPart, ScreenProps } from '../screens/contract';
import type { FrameLayout } from '../layout/layout';

/** One cell: the place's id (`here` for the device's own) and its box, CSS px of the frame from its top left. */
export interface PlaceCell {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
}

/** The seam's word. */
export interface PlacesSeen {
  /** The cells the screen draws on this frame (the page in view), in the order shown. */
  cells: PlaceCell[];
}

/** The start of a cell's part name: `cell:<place id>` (src/ui/screens/places.tsx). */
export const CELL_PART = 'cell:';

/** A part's box as the page places it (`placeStyle` of PartView.tsx), for a part that hangs from its top left. */
function boxOf(part: ScreenPart, frame: FrameLayout): Omit<PlaceCell, 'id'> | null {
  const { at } = part;
  if (at.width === undefined || at.height === undefined || at.hang !== undefined) return null;
  const inFrame = at.space === 'frame', scale = inFrame ? 1 : frame.s;
  const [across, down] = at.from ?? ['left', 'top'];
  return { x: inFrame ? at.x : frame.x(at.x, across), y: inFrame ? at.y : frame.y(at.y, down), width: at.width * scale, height: at.height * scale };
}

/**
 * The cells of the Places screen drawn with `props`, from its parts (`SCREENS.places.parts(props)`). Null off
 * Places, with no interface and on Glance, where the screen draws no cell.
 */
export function placesSeen(props: ScreenProps, parts: (props: ScreenProps) => ScreenPart[]): PlacesSeen | null {
  if (props.address.route !== 'places' || !props.address.ui || props.frame.layout === 'glance') return null;
  const cells: PlaceCell[] = [];
  for (const part of parts(props)) {
    if (!part.name.startsWith(CELL_PART)) continue;
    const box = boxOf(part, props.frame);
    if (box) cells.push({ id: part.name.slice(CELL_PART.length), ...box });
  }
  return { cells };
}
