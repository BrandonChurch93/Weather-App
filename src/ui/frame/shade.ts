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
import { textSizeNow } from '../screens/shared/textSize';
import { SHADE_LIMIT_WHITE, limitUnder } from './ink';
import { shadeShown, wordFades } from '../type/wordFade';
import { GROUND_PANEL, coverShare } from './face';
import { arrivedShare } from './opening';
import { searchCoversCanvas, type InterfacePanel } from './panels';
import { SHEET_PART, sheetHeldIn, sheetMove, sheetPlace } from './sheet';
import { rectIn, type Slide } from './slide';

/** A rectangle in CSS px of the frame from its top left (`FrameRect` of src/core/frame.ts). */
export interface BlockRect { x: number; y: number; width: number; height: number }

/** One block as the stage takes it (`WorldShadeBlock` of src/core/frame.ts): `share` left out is 1, the block whole. */
export interface ShadeBlock { rect: BlockRect; limit: number; share?: number; /** The parts whose type it shades, joined by ` + ` (core/frame.ts, WorldShadeBlock.name). */ name: string }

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

/**
 * A type block at the text size f of R44 (1 to 1.3). A part states the box of its type as the type stands at 1
 * (typeBox.ts measures at 1, and the screens that ask it apply the text size to their own rows themselves), and on
 * the page the type grows by f from the corner its part hangs on (`at.hang`: to the right and down of a part hung
 * by its left top, to both sides of one hung by its centre). So the block is the stated box grown by f from that
 * corner. MEASURED Dec 14, 2026 on Storm, iPad, at 1.3: the type stood 21.0, 19.5 and 37.3 px past the right side
 * of the three boxes stated for it. The larger box is the safe side: a box a screen has grown itself is grown
 * again here and only shades more. At 1 the box is handed back as it is, the same object.
 */
export function blockAtTextSize(rect: BlockRect, part: Pick<BlockPart, 'at'>, f: number): BlockRect {
  if (!(f > 1)) return rect;
  const [hangX, hangY] = part.at.hang ?? ['left', 'top'];
  const width = rect.width * f, height = rect.height * f;
  return { x: rect.x - HANG[hangX] * (width - rect.width), y: rect.y - HANG[hangY] * (height - rect.height), width, height };
}

/** The parts of a list that could be blocks and state no box: by name, in the list's order. */
export function unboxed(parts: readonly BlockPart[], frame: FrameLayout): string[] {
  return parts.filter((part) => part.block !== false && partBlockRect(part, frame) === null).map((part) => part.name);
}

/** The hours list's own box (and the same of the layout left, `was:`): slide.ts, `LIST`. */
const LIST_OWN = /^(was:)?own:(hours|trace)/;
interface Entry { rect: BlockRect; limit: number; share: number; side: number; kin?: boolean; row?: boolean; name: string }
/** The names of two blocks made one: each part once, in the order met. */
const named = (a: string, b: string): string => [...new Set([...a.split(' + '), ...b.split(' + ')])].join(' + ');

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
        // LAB (row 4): a row of the list and the readings' block are never one box, else the box of the two covers the rows that have gone.
        if (!sides && ((a.row && b.kin) || (a.kin && b.row))) continue;
        if (!(a.kin && b.kin) && !tiles(a.rect, b.rect)) continue;
        out[i] = { rect: around(a.rect, b.rect), limit: Math.min(a.limit, b.limit), share: sides ? Math.min(1, a.share + b.share) : a.share, side: a.side, kin: a.kin && b.kin, row: a.row || b.row, name: named(a.name, b.name) };
        out.splice(j, 1);
        again = true;
        break find;
      }
    }
  }
  return out;
}

/**
 * No more than `most`: the two that stand nearest are made one (the earliest such two), the larger share kept.
 * THE BOX OF THE TWO FOLLOWS THE WEAKER SHARE (kit/FAULTS.md rows 538 and 539; the type seat's 13 lines of Dec 13, 2026,
 * 6:25 AM MT, written here by the sky seat with its word): in a move a block that leaves or arrives stands at the move's
 * share and one that stays at 1, and made one with a staying block it took that block's whole share for the two's larger box
 * and stricter limit, until the frame it was gone. MEASURED Dec 13, 2026, iPad, Now to This Week under rain: the page switch
 * (244 by 44 CSS px, limit 0.183, share 1) made one with a leaving block at share 0.008 stood as 244 by 119 at limit 0.099
 * and share 1 on frame 119 and as itself on frame 120. So the box and the limit go from the stronger one's own to the two's
 * by the weaker share over the stronger: equal shares (a page at rest) give the box and the limit they were, to the bit; a
 * weaker share of 0 gives the stronger block alone, so nothing is left to go at one frame. The pair stays the nearest two:
 * a rule that chose the pair by its shares moved the step to the move's first frame (the type seat, MEASURED on the blocks:
 * 46,608 px2 at frame 1 where this has 912 at most between any two frames).
 */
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
    const strong = a.share >= b.share ? a : b, weak = strong === a ? b : a;
    const t = strong.share > 0 ? weak.share / strong.share : 1;
    const whole = around(a.rect, b.rect);
    const mix = (from: number, to: number) => from + (to - from) * t;
    const rect = t >= 1 ? whole : { x: mix(strong.rect.x, whole.x), y: mix(strong.rect.y, whole.y), width: mix(strong.rect.width, whole.width), height: mix(strong.rect.height, whole.height) };
    out[i] = { rect, limit: t >= 1 ? Math.min(a.limit, b.limit) : mix(strong.limit, Math.min(a.limit, b.limit)), share: strong.share, side: a.side, name: named(a.name, b.name) };
    out.splice(j, 1);
  }
  return out;
}

/** One side of the frame: the screen's parts as the screen gives them, with the props they were asked with. */
export interface ShadeSide {
  props: Pick<ScreenProps, 'address' | 'frame'> & { move?: MoveNow | null; opening?: OpeningView | null };
  /** In the Warning sheet's move (sheet.ts), on Storm's side: the names of the parts the Warning's side has too; every other part's block goes and comes with its type. Left out: every block stands. */
  stays?: ReadonlySet<string>;
  parts: readonly (BlockPart & { group?: string; arrives?: ScreenPart['arrives'] })[];
}

/**
 * The frame's type blocks. `own`: the side the address draws; `other`: the other side of a move's cross (cross.ts)
 * or null; `panels`: the panels of the same frame (the frame's own and the screen's), as handed to the canvas;
 * `most`: the stage's `SHADE_BLOCKS_MOST`; `f`: the text size the page's type stands at (`blockAtTextSize`), the
 * root's own where it is not given, 1 where no page stands.
 */
export function shadeBlocksOf(own: ShadeSide, other: ShadeSide | null, panels: readonly InterfacePanel[], most: number, slide: Slide | null = null, f: number = textSizeNow()): ShadeBlock[] {
  const { address, frame } = own.props;
  if (!address.ui || frame.layout === 'glance' || searchCoversCanvas(address.route, frame.layout)) return [];
  // Search's ground (the whole frame, lent to the side left in a move to a Search that covers the canvas) is no glass a part stands on.
  const glass = panels.filter((panel) => panel.kind === 'glass' && panel.phase > 0 && panel.id !== GROUND_PANEL).map((panel) => panel.rect);
  const entries: Entry[] = [];
  const add = (rect: BlockRect, part: BlockPart, share: number, side: number, kin = false, row = false): void => {
    if (!(share > 0) || glass.some((panel) => inside(rect.x + rect.width / 2, rect.y + rect.height / 2, panel))) return;
    // Whether the part stands on glass is asked of the box as stated; the block handed on is that box at the text size.
    entries.push({ rect: blockAtTextSize(rect, part, f), limit: part.block ? (part.block.limit ?? SHADE_LIMIT_WHITE) : SHADE_LIMIT_WHITE, share: Math.min(1, share), side, kin, row, name: part.name });
  };
  [own, other].forEach((side, index) => {
    if (side === null) return;
    // To and from a Search that covers the canvas the type goes and comes with its side's half of the move (face.ts, `coverShare`), and its shade with it.
    const shown = partShown(side.props.move ?? null, side.props.address) * coverShare(side.props.move ?? null, side.props.address, side.props.frame);
    // The Warning sheet's move (sheet.ts): on the Warning's side the rod's blocks stand whole and the sheet's own block travels with its glass;
    // on Storm's side the block of a part only that side has goes and comes with the part.
    const sheet = index === 0 ? sheetMove(side.props.move ?? null) : null;
    for (const part of side.parts) {
      const rest = partBlockRect(part, side.props.frame);
      if (rest === null) continue;
      const onSheet = sheet !== null && side.props.address.route === 'warning';
      const carried = onSheet && part.name === SHEET_PART ? sheetPlace(side.props.frame, rest, sheet.way, sheetHeldIn(sheet)) : null;
      const box = carried ? { ...rest, x: rest.x + carried.x, y: rest.y + carried.y } : rest;
      const inSheet = sheet === null || onSheet ? 1 : side.stays && !side.stays.has(part.name) ? sheet.goes : 1;
      // LAB (row 358): in a step of layout's slide the block stands in the pose its type has and is seen as much as its type is
      // (slide.ts); an hour's part of the layout left is that layout's block, below (`olds`).
      const slid = index === 0 && slide ? slide(part.name) : null;
      // LAB (row 358 a): in the slide the list's own box is no block; its rows are, each as much as it is seen, so the dim is never taller than the rows still seen.
      if (slid !== null && LIST_OWN.test(part.name)) continue;
      // LAB (the type's lines for the frame, written here by the frame): the shade under a ring hour word goes with the word's near shadow (wordFade.ts).
      const seen = slid === null ? 1 : wordFades(part.name) ? shadeShown(slid.shown) : slid.shown;
      // A part that travels: its corner as its type's, its box from the one the layout left gave it to this one's by the way left (the two layouts state two boxes).
      const old = slid?.from ? slide!.before.parts.find((one) => one.name === part.name) : undefined, was = old ? partBlockRect(old, slide!.before.frame) : null;
      const mix = (a: number, b: number): number => a * slid!.from!.left + b * (1 - slid!.from!.left);
      const rect = !slid ? box : !was ? rectIn(box, slid) : {
        x: slid.at[0] + slid.x + mix(was.x - slid.from!.at[0], box.x - slid.at[0]), y: slid.at[1] + slid.y + mix(was.y - slid.from!.at[1], box.y - slid.at[1]),
        width: mix(was.width, box.width), height: mix(was.height, box.height),
      };
      // The four readings stay one block while their pairs travel apart (else the block parts in two and closes again, each in one frame).
      add(rect, part, arrivedShare(part, side.props.opening ?? null) * (onSheet && part.name !== SHEET_PART ? 1 : shown * inSheet) * seen, index, slid !== null && part.name.startsWith('reading:'), slid !== null && part.name.startsWith('hour:'));
    }
  });
  // The layout left: the parts it had alone and its hours (give-up 1: an hour is the row of the one layout and the stack of the other), in their poses.
  if (slide) {
    for (const old of slide.olds) { const box = LIST_OWN.test(old.part.name) ? null : partBlockRect(old.part, old.frame); if (box) add(rectIn(box, old.slid), old.part, wordFades(old.part.name) ? shadeShown(old.slid.shown) : old.slid.shown, 0, false, old.part.name.startsWith('was:hour:')); }
  }
  // THE SWITCH'S THREE WORDS (fault 165; the lead's order of Dec 6, 2026, 10:58 PM MT). The tab pill stands on glass
  // and was no block by the rule above; over the sky's lit masses its glass does not hold the words (Now read 2.68
  // to 1 on cloudy, STATED by the sky). So the pill is a block by its own rectangle, which the three words span, at
  // the limit of the words' own inks (the table of ink.ts) and at the share the pill has arrived by (its panel's
  // `phase`). The lit fill is not one more block: it lies inside the pill. Under Search's dim the pill and the
  // scene are darkened by the same share, so the ratio is the same and the block stands.
  for (const panel of panels) {
    if (panel.kind !== 'glass' || !(panel.phase > 0) || !(panel.id === 'tab-pill' || panel.id.endsWith(':tab-pill'))) continue;
    const pill = { x: panel.rect.x, y: panel.rect.y, width: panel.rect.width, height: panel.rect.height };
    // LAB (row 358): the block that stands under the pill within the pill's own height (the ring's top label) is as wide as the pill and reaches its foot,
    // so the two are one box when both stand and the most allowed is never met by a block made of two in one frame (iPad's 17 of the stage's 16).
    if (slide) for (const under of entries) {
      const mid = under.rect.x + under.rect.width / 2, off = under.rect.y - pill.y - pill.height;
      if (mid > pill.x && mid < pill.x + pill.width && off >= 0 && off < pill.height && under.rect.width < pill.width) under.rect = around(under.rect, { ...pill, y: pill.y + pill.height, height: 0 });
    }
    entries.push({ rect: pill, limit: limitUnder('tabWord', 'tabWord.lit'), share: Math.min(1, panel.phase), side: 0, name: 'tab-pill' });
  }
  return within(tiled(entries), most).map((entry) => (entry.share < 1 ? { rect: entry.rect, limit: entry.limit, share: entry.share, name: entry.name } : { rect: entry.rect, limit: entry.limit, name: entry.name }));
}
