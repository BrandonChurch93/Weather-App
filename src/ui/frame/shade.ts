// The type blocks of a frame for the scene's soft shade (kit/spec/SCREENS.md 8, the second of the three means;
// the lead's rulings of 5:11 and 5:49 AM MT, Dec 6, 2026; the shape agreed with the stage's builder at 5:24 and
// 5:50 AM MT). Where a bright kind stands behind type the scene darkens that zone; this file says where the type is.
//
// Arithmetic alone, from the same frame, address, values, move and opening the panels and the icons come from: no
// page is read, so a capture and a live frame hand the same list. (The page is laid after the canvas of the same
// frame is drawn, so a box read off the page would be the frame before's.)
//
// What is a block (the lead's rulings of 5:11 and 5:59 AM MT): every block of type that must hold 4.5 to 1 over the
// world, the ring's labels among them; a control with its own glass ground is not, and the tab pill stands on glass
// in every layout. So:
// - a part of the screen is a block by its box (`partBlockRect`): the one it states in `block`, else its own stated
//   box; a part that states neither is not handed (`unboxed` names them, and a test counts them);
// - a part with `block: false`, a part whose middle lies on a glass panel of the same frame, and a part that has
//   not begun to arrive (share 0) are left out;
// - the tab pill's three words are one block, the pill's own rectangle (fault 165: the one control whose glass does
//   not hold its type over the sky's lit masses);
// - under Search's plain dark screen (iPhone) the canvas is not seen and nothing is handed.
// Each block carries the share its type is seen at (the opening's arrival times the screens' own word in a move),
// so the shade comes and goes with the type. Parts that tile one box are one block (the four readings, the week
// row, the hours list: `TILES_WITHIN`); the two sides of a move's cross that stand in one box are one block with
// both shares together. Never more than `most` (the stage's `SHADE_BLOCKS_MOST`): beyond it the nearest two are
// merged, again and again.

import type { MoveNow } from '../../motion';
import type { FrameLayout, OpeningView, Place, ScreenPart, ScreenProps } from '../screens/contract';
import { partShown } from '../screens/shared/move';
import { SHADE_LIMIT_WHITE, limitUnder } from './ink';
import { arrivedShare } from './opening';
import { searchCoversCanvas, type InterfacePanel } from './panels';

/** A rectangle in CSS px of the frame from its top left (`FrameRect` of src/core/frame.ts). */
export interface BlockRect { x: number; y: number; width: number; height: number }

/** One block as the stage takes it (`WorldShadeBlock` of src/core/frame.ts): `share` left out is 1, the block whole. */
export interface ShadeBlock { rect: BlockRect; limit: number; share?: number }

/** The limit handed where a part states none: white type's row of the one table (ink.ts; SCREENS 8). */
export { SHADE_LIMIT_WHITE };

/**
 * Two blocks are one where they tile one box: the box around both is at most this many times the ground the two
 * cover. The week row's columns (1.31 on Desktop) and the readings (1.13) are under it; two labels of the ring,
 * which stand apart, are far over it and stay two.
 */
export const TILES_WITHIN = 1.5;

/**
 * And the empty ground the box around both adds is at most this many times the smaller of the two. Without it a
 * large block takes in a small one that stands well off it, and then the next: MEASURED on iPad Now, the hero took
 * the ring's labels one by one until the whole frame was one block. A label 33 by 41 px beside the hero adds 15
 * times its own ground; a day's column adds 0.37 of it, the readings under the hours list 0.27.
 */
export const EMPTY_OF_SMALLER = 1;

/** Two shares are one share within this: a float's breadth, so parts of one arrival merge and no others. */
const SAME_SHARE = 1e-9;

const HANG = { left: 0, centre: 0.5, right: 1, top: 0, middle: 0.5, bottom: 1 } as const;

/** What `partBlockRect` reads of a part. */
export type BlockPart = Pick<ScreenPart, 'name' | 'at' | 'block'>;

/**
 * The box of a part's type in CSS px of the frame, as the frame places the part (`placeStyle` of PartView.tsx, the
 * same arithmetic): null where the part is no block (`block: false`) or states no box.
 */
export function partBlockRect(part: BlockPart, frame: FrameLayout): BlockRect | null {
  if (part.block === false) return null;
  const at: Place = part.at;
  const stated = part.block ?? {};
  const width = stated.width ?? at.width;
  const height = stated.height ?? at.height;
  if (width === undefined || height === undefined || !(width > 0) || !(height > 0)) return null;
  const inFrame = at.space === 'frame';
  const scale = inFrame ? 1 : frame.s;
  const [across, down] = at.from ?? ['left', 'top'];
  const [hangX, hangY] = at.hang ?? ['left', 'top'];
  const left = inFrame ? at.x : frame.x(at.x, across);
  const top = inFrame ? at.y : frame.y(at.y, down);
  // The part's own box hangs on (left, top) by its own size; where the part states one, that is the size hung.
  const ownWidth = (at.width ?? width) * scale;
  const ownHeight = (at.height ?? height) * scale;
  return {
    x: left - HANG[hangX] * ownWidth + (stated.x ?? 0) * scale,
    y: top - HANG[hangY] * ownHeight + (stated.y ?? 0) * scale,
    width: width * scale,
    height: height * scale,
  };
}

/** The parts of a list that could be blocks and state no box: by name, in the list's order. */
export function unboxed(parts: readonly BlockPart[], frame: FrameLayout): string[] {
  return parts.filter((part) => part.block !== false && partBlockRect(part, frame) === null).map((part) => part.name);
}

interface Entry { rect: BlockRect; limit: number; share: number; side: number }

const area = (rect: BlockRect): number => rect.width * rect.height;
const around = (a: BlockRect, b: BlockRect): BlockRect => {
  const x = Math.min(a.x, b.x), y = Math.min(a.y, b.y);
  return { x, y, width: Math.max(a.x + a.width, b.x + b.width) - x, height: Math.max(a.y + a.height, b.y + b.height) - y };
};
const shared = (a: BlockRect, b: BlockRect): number =>
  Math.max(0, Math.min(a.x + a.width, b.x + b.width) - Math.max(a.x, b.x)) * Math.max(0, Math.min(a.y + a.height, b.y + b.height) - Math.max(a.y, b.y));
/** How far two rectangles stand apart, CSS px: 0 where they touch or overlap. */
const gap = (a: BlockRect, b: BlockRect): number =>
  Math.hypot(Math.max(0, Math.max(a.x, b.x) - Math.min(a.x + a.width, b.x + b.width)), Math.max(0, Math.max(a.y, b.y) - Math.min(a.y + a.height, b.y + b.height)));
const tiles = (a: BlockRect, b: BlockRect): boolean => {
  const covered = area(a) + area(b) - shared(a, b);
  const empty = area(around(a, b)) - covered;
  return empty <= (TILES_WITHIN - 1) * covered && empty <= EMPTY_OF_SMALLER * Math.min(area(a), area(b));
};
const inside = (x: number, y: number, rect: BlockRect): boolean => x >= rect.x && x <= rect.x + rect.width && y >= rect.y && y <= rect.y + rect.height;

/**
 * Blocks that tile one box made one, in the list's order. Of one side: only where their shares are the same (parts
 * of one arrival), so the opening's steps stay apart until they stand. Of the two sides of a cross: the shares
 * together, 1 at most, so the box the old and the new number share is as dark as one whole number's.
 */
function tiled(list: readonly Entry[]): Entry[] {
  const out = list.map((entry) => ({ ...entry }));
  for (let again = true; again; ) {
    again = false;
    find: for (let i = 0; i < out.length; i += 1) {
      for (let j = i + 1; j < out.length; j += 1) {
        const a = out[i]!, b = out[j]!;
        const sides = a.side !== b.side;
        if (!sides && Math.abs(a.share - b.share) > SAME_SHARE) continue;
        if (!tiles(a.rect, b.rect)) continue;
        out[i] = { rect: around(a.rect, b.rect), limit: Math.min(a.limit, b.limit), share: sides ? Math.min(1, a.share + b.share) : a.share, side: a.side };
        out.splice(j, 1);
        again = true;
        break find;
      }
    }
  }
  return out;
}

/** No more than `most`: the two that stand nearest are made one (the earliest such two), the larger share and the stricter limit kept. */
function within(list: readonly Entry[], most: number): Entry[] {
  const out = [...list];
  while (out.length > Math.max(1, most)) {
    let best: [number, number] = [0, 1];
    let least = Infinity;
    for (let i = 0; i < out.length; i += 1) {
      for (let j = i + 1; j < out.length; j += 1) {
        const far = gap(out[i]!.rect, out[j]!.rect);
        if (far < least) { least = far; best = [i, j]; }
      }
    }
    const [i, j] = best;
    const a = out[i]!, b = out[j]!;
    out[i] = { rect: around(a.rect, b.rect), limit: Math.min(a.limit, b.limit), share: Math.max(a.share, b.share), side: a.side };
    out.splice(j, 1);
  }
  return out;
}

/** One side of the frame: the screen's parts as the screen gives them, with the props they were asked with. */
export interface ShadeSide {
  props: Pick<ScreenProps, 'address' | 'frame'> & { move?: MoveNow | null; opening?: OpeningView | null };
  parts: readonly (BlockPart & { group?: string; arrives?: ScreenPart['arrives'] })[];
}

/**
 * The frame's type blocks. `own`: the side the address draws; `other`: the other side of a move's cross (cross.ts)
 * or null; `panels`: the panels of the same frame (the frame's own and the screen's), as handed to the canvas;
 * `most`: the stage's `SHADE_BLOCKS_MOST`.
 */
export function shadeBlocksOf(own: ShadeSide, other: ShadeSide | null, panels: readonly InterfacePanel[], most: number): ShadeBlock[] {
  const { address, frame } = own.props;
  if (!address.ui || frame.layout === 'glance' || searchCoversCanvas(address.route, frame.layout)) return [];
  const glass = panels.filter((panel) => panel.kind === 'glass' && panel.phase > 0).map((panel) => panel.rect);
  const entries: Entry[] = [];
  [own, other].forEach((side, index) => {
    if (side === null) return;
    const shown = partShown(side.props.move ?? null, side.props.address);
    for (const part of side.parts) {
      const rect = partBlockRect(part, side.props.frame);
      if (rect === null) continue;
      const share = arrivedShare(part, side.props.opening ?? null) * shown;
      if (!(share > 0)) continue;
      if (glass.some((panel) => inside(rect.x + rect.width / 2, rect.y + rect.height / 2, panel))) continue;
      entries.push({ rect, limit: part.block ? (part.block.limit ?? SHADE_LIMIT_WHITE) : SHADE_LIMIT_WHITE, share: Math.min(1, share), side: index });
    }
  });
  // THE SWITCH'S THREE WORDS (fault 165; the lead's order of Dec 6, 2026, 10:58 PM MT). The tab pill stands on glass
  // and was no block by the rule above; over the sky's lit masses its glass does not hold the words (Now read 2.68
  // to 1 on cloudy, STATED by the sky). So the pill is a block by its own rectangle, which the three words span, at
  // the limit of the words' own inks (the table of ink.ts) and at the share the pill has arrived by (its panel's
  // `phase`). The lit fill is not one more block: it lies inside the pill. Under Search's dim the pill and the
  // scene are darkened by the same share, so the ratio is the same and the block stands.
  for (const panel of panels) {
    if (panel.kind !== 'glass' || !(panel.phase > 0) || !(panel.id === 'tab-pill' || panel.id.endsWith(':tab-pill'))) continue;
    entries.push({ rect: { x: panel.rect.x, y: panel.rect.y, width: panel.rect.width, height: panel.rect.height }, limit: limitUnder('tabWord', 'tabWord.lit'), share: Math.min(1, panel.phase), side: 0 });
  }
  return within(tiled(entries), most).map((entry) => (entry.share < 1 ? { rect: entry.rect, limit: entry.limit, share: entry.share } : { rect: entry.rect, limit: entry.limit }));
}
