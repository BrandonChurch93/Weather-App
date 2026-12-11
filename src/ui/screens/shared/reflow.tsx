// What happens INSIDE a block of type while the frame goes from one layout to another (fault 340; kit/spec/MOTION.md
// 9.3, Size to size; the lead's rulings of Dec 9, 2026, 10:51 and 10:54 AM MT). The frame says where a block is and
// when (src/ui/frame/slide.ts); a block draws itself for two numbers the frame hands it:
//
//   `arrange`, 0 to 1, on the block's own clock: 0 is the arrangement of the layout left, 1 the one arrived at;
//   `size`, 0 to 1, on the whole move's clock: the share the type's sizes have eased by (src/ui/type/ease.ts).
//
// One state in a frame, never two of one word:
//   - a piece both layouts have is seated between its two seats, measured from the part's corner as the ARRIVING
//     layout defines it (the frame carries that corner);
//   - a piece only the layout left had goes over the first half of `arrange`; one only the layout arrived at has
//     comes over the second half; a piece whose letters change goes out whole, then comes in, on the same halves.
// With no move (`reflow` absent, or both numbers 1) every block is drawn as it always was, to the byte.

import type { CSSProperties, ReactNode } from 'react';
import { frameLayout, type LayoutName } from '../../layout/layout';
import { easedType } from '../../type/ease';
import type { TypeLayout } from '../../type/roles';
import type { FrameLayout, Reflow, ScreenProps } from '../contract';
import { Put, type Align } from './Type';

export type { Reflow };

/** One part in a move: the two layouts, the scale each has on the frame of the instant, and the part's two numbers. */
export interface Flow {
  from: TypeLayout;
  here: TypeLayout;
  /** The scale the layout left has on this frame, and the scale of the layout drawn. */
  was: number;
  s: number;
  /** The scale each of the two layouts has at its own rest, where the move's two ends are known sizes (`Reflow.rests`): the sizes go between these. */
  rests?: readonly [number, number];
  arrange: number;
  size: number;
}

export const clamp = (n: number): number => (n < 0 ? 0 : n > 1 ? 1 : n);
export const mix = (a: number, b: number, t: number): number => a + (b - a) * t;
const typed = (layout: LayoutName): layout is TypeLayout => layout === 'desktop' || layout === 'ipad' || layout === 'iphone';

/** The least share of the scale drawn at which the layout left may be drawn for anything to travel in a visitor's own window (kit/spec/SCREENS.md line 52; tests/size-slide.mjs, `SCALE_FLOOR`). */
export const JUMP_FLOOR = 0.78;

/** The move a part is in, or null where it is drawn at rest: no move, a layout with no arrangement of its own (Short, Glance), or both numbers at their end. */
export function flowOf(props: Pick<ScreenProps, 'frame' | 'reflow'>, part: string): Flow | null {
  const { frame, reflow } = props;
  if (!reflow || reflow.from === frame.layout || !typed(reflow.from) || !typed(frame.layout)) return null;
  const was = frameLayout(frame.W, frame.H, frame.insets, null, reflow.from).s;
  // A visitor's own window (no rests handed): where the layout left would be drawn under the floor or over its inverse nothing travels (the frame's rule), so the block is drawn at rest.
  if (!reflow.rests && (was < frame.s * JUMP_FLOOR || was * JUMP_FLOOR > frame.s)) return null;
  const arrange = clamp(reflow.arrange(part));
  const size = clamp(reflow.size);
  if (arrange >= 1 && size >= 1) return null;
  return { from: reflow.from, here: frame.layout, was, s: frame.s, rests: reflow.rests, arrange, size };
}

/** `ScreenPart.sized` for a part drawn by its flow: it wears its own eased sizes, so the frame shifts it and does not scale it. */
export const sizedIn = (flow: Flow | null): true | undefined => (flow ? true : undefined);

/** Where a piece stands in a part: px of its layout's reference frame from the part's corner, and which point of the piece stands there. */
export interface Seat { x: number; y: number; align?: Align }

const SHARE: Record<Align, number> = { left: 0, centre: 0.5, right: 1 };

/** How much of a piece only the layout left had is still seen, and of one only the layout arrived at has. */
export const goes = (flow: Flow): number => clamp(1 - 2 * flow.arrange);
export const comes = (flow: Flow): number => clamp(2 * flow.arrange - 1);

/**
 * A piece both layouts have that stands where a thing only ONE of them has stands (the glyph beside a reading's words
 * on Desktop): it makes room over the first half, before the thing comes (`roomFirst`), or closes up over the second,
 * after the thing has gone (`roomLast`). The thing itself is seen by `comes` and `goes`, so the two never share a px.
 */
export const roomFirst = (flow: Flow): Flow => ({ ...flow, arrange: clamp(2 * flow.arrange) });
export const roomLast = (flow: Flow): Flow => ({ ...flow, arrange: clamp(2 * flow.arrange - 1) });

/**
 * Two pieces of one block that stand ONE OVER THE OTHER in one layout and SIDE BY SIDE in the other (a day's high and
 * low; a reading's label and value): on straight ways they pass through each other. So the turn is taken in two
 * halves of the block's own share, and the first half always opens the room the second needs: leaving the column
 * they go apart sideways first and then come level; leaving the line they go apart up and down first and then come
 * under each other. `across` is the clock of a piece's x, `rise` of its y.
 * MEASURED on the first pictures of iPhone to iPad (Dec 9, 2026, 12:02 PM MT): on straight ways the ink of a day's
 * high lay on its low in 12 of 85 frames.
 */
export function turned(flow: Flow, leaving: 'column' | 'line'): { across: Flow; rise: Flow } {
  return leaving === 'column' ? { across: roomFirst(flow), rise: roomLast(flow) } : { across: roomLast(flow), rise: roomFirst(flow) };
}

/** A length of the layout left, in the reference px of the layout drawn: the same px of the frame. */
export const fromOld = (n: number, flow: Flow): number => (n * flow.was) / flow.s;
/**
 * One way (`Flow.rests`): how far a line stands under its block's corner goes between its px at the two rests, as the sizes do; letters that keep
 * their size on seats that shrink with the frame of the instant stand on each other (the hero's condition on its numeral, MEASURED Dec 10, 2026).
 * `downOld`: a height of the layout left; `downHere`: one of the layout drawn; both in the reference px of the layout drawn. Left out, as before.
 */
const downOld = (n: number, flow: Flow): number => (n * (flow.rests?.[0] ?? flow.was)) / flow.s;
const downHere = (n: number, flow: Flow): number => (flow.rests ? (n * flow.rests[1]) / flow.s : n);

/**
 * A piece's seat between its two layouts, in the reference px of the layout drawn; `hung` is the share of its own
 * width it is shifted left by (0 left, 0.5 centred, 1 right).
 */
export function seatBetween(was: Seat, here: Seat, flow: Flow): { x: number; y: number; hung: number } {
  const t = flow.arrange;
  return { x: mix(fromOld(was.x, flow), here.x, t), y: mix(downOld(was.y, flow), downHere(here.y, flow), t), hung: mix(SHARE[was.align ?? 'left'], SHARE[here.align ?? 'left'], t) };
}

const put = (frame: FrameLayout, x: number, y: number, hung: number, shown: number): CSSProperties => ({
  position: 'absolute',
  left: frame.px(x),
  top: frame.px(y),
  transform: hung === 0 ? undefined : `translateX(${-hung * 100}%)`,
  opacity: shown < 1 ? shown : undefined,
});

/**
 * One piece of a part at its seat. `was`: its seat in the layout left, null where that layout has no such piece.
 * `here`: its seat in the layout drawn, null where this layout has none (it is then drawn only while it goes).
 * At rest it is `Put` at `here`, and nothing where `here` is null.
 */
export function Seated({ frame, flow, rise, was, here, children }: { frame: FrameLayout; flow: Flow | null; rise?: Flow | null; was: Seat | null; here: Seat | null; children?: ReactNode }) {
  if (!flow) return here ? <Put frame={frame} x={here.x} y={here.y} align={here.align}>{children}</Put> : null;
  if (was && here) {
    const at = seatBetween(was, here, flow);
    // `rise`: the piece goes up or down on a clock that is not the clock it goes sideways on (`turned`, below).
    const y = rise ? seatBetween(was, here, rise).y : at.y;
    return <span style={put(frame, at.x, y, at.hung, 1)}>{children}</span>;
  }
  if (here) {
    const shown = comes(flow);
    return shown > 0 ? <span data-comes="" style={put(frame, here.x, downHere(here.y, flow), SHARE[here.align ?? 'left'], shown)}>{children}</span> : null;
  }
  if (was) {
    const shown = goes(flow);
    return shown > 0 ? <span data-goes="" style={put(frame, fromOld(was.x, flow), downOld(was.y, flow), SHARE[was.align ?? 'left'], shown)}>{children}</span> : null;
  }
  return null;
}

/** A piece whose letters differ between the two layouts, in place: `was` goes out whole over the first half, then `children` comes in. */
export function Crossed({ flow, was, children }: { flow: Flow | null; was: ReactNode; children?: ReactNode }) {
  if (!flow) return <>{children}</>;
  if (flow.arrange < 0.5) return <span data-goes="" style={{ display: 'block', opacity: goes(flow) }}>{was}</span>;
  const shown = comes(flow);
  return <span data-comes="" style={{ display: 'block', opacity: shown < 1 ? shown : undefined }}>{children}</span>;
}

/** The block's type at its eased sizes: the properties of src/ui/type/ease.ts on a box that is no box of its own. At rest, the children alone. */
export function Sized({ flow, children }: { flow: Flow | null; children?: ReactNode }) {
  if (!flow || flow.size >= 1) return <>{children}</>;
  const worn = easedType({ layout: flow.from, s: flow.rests?.[0] ?? flow.was }, { layout: flow.here, s: flow.s, rest: flow.rests?.[1] }, flow.size);
  return <span data-sized={Math.floor(flow.size * 1000 + 0.5) / 1000} style={{ display: 'contents', ...worn } as CSSProperties}>{children}</span>;
}

/** A number between the layout left's (a length of its own reference frame) and the layout drawn's, on `arrange`, in the reference px of the layout drawn. */
export function between(was: number, here: number, flow: Flow | null): number {
  return flow ? mix(fromOld(was, flow), here, flow.arrange) : here;
}
