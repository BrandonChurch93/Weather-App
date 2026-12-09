// An hour's words inside a move between two layouts (fault 340; ../shared/reflow.tsx). An hour has two forms: on the
// ring (iPad, iPhone) a stack hung by the middle of its top, the label over the temperature over the chance of rain;
// in Desktop's list a row, the label at the left, the chance of rain 100 px in, the temperature at the right. The
// three words are in both, so each goes between its two seats; none is ever drawn twice.
//
// The two forms are tied at one point: the middle of the stack's top stands `HOUR_ROW.hang` px from the row's left,
// at the row's top. That is 41 px right of the middle of the row's icon (the icon is 30 px wide from x 62), so the
// stack stands beside the icon as it stands beside its sun on the ring's right side, and no word lies on the icon:
// MEASURED on the first picture of the move (Dec 9, 2026, 11:29 AM MT), hung on the icon's own middle the label and
// the temperature lay over it. The frame carries the part's corner so that the icon follows the hour's sculpture.

import type { CSSProperties } from 'react';
import { inkStyle } from '../../type';
import { typeScale } from '../../type/ease';
import { TYPE_ROLES, type TypeLayout } from '../../type/roles';
import type { FrameLayout, Value } from '../contract';
import { Seated, Sized, type Flow, type Seat } from '../shared/reflow';
import { T } from '../shared/Type';

/** The gap between two lines of an hour's stack on the ring, reference px of its layout. MEASURED on iPad 01 and iPhone 01 (ipad.tsx, phone.tsx). */
export const HOUR_GAP = { ipad: 5.5, iphone: 3.5 } as const;
/** The row of Desktop's list, reference px from its corner: the three words' seats, how many rows the list has, and the point the ring's stack hangs from. */
export const HOUR_ROW = {
  label: { x: 0, y: 12 } as Seat,
  chance: { x: 100, y: 11 } as Seat,
  value: { x: 300, y: 9.5, align: 'right' } as Seat,
  rows: 6,
  hang: 118,
} as const;

export type HourPiece = 'label' | 'value' | 'chance';
const ROLE = { label: 'label', value: 'value', chance: 'chanceOfRain' } as const;
const mix = (a: number, b: number, t: number): number => a + (b - a) * t;
const ring = (layout: TypeLayout): layout is 'ipad' | 'iphone' => layout !== 'desktop';

/** A role's size in px of the frame at this instant of the move: the px the layout left drew, eased to this one's (src/ui/type/ease.ts). */
function sizePx(piece: HourPiece, flow: Flow): number {
  const size = TYPE_ROLES[ROLE[piece]].size;
  return mix(size[flow.from] * typeScale(flow.from, flow.was), size[flow.here] * typeScale(flow.here, flow.s), flow.size);
}

/** The tops of the stack's three lines under its hang point, px of the frame: each line is as tall as its type (`T` sets a line of 1). */
export function stackTops(flow: Flow, gapPx: number): Record<HourPiece, number> {
  const value = sizePx('label', flow) + gapPx;
  return { label: 0, value, chance: value + sizePx('value', flow) + gapPx };
}

/** The gap of the ring's stack in px of the frame, between the two rings' own where both layouts have a ring. */
export function stackGap(flow: Flow, restPx: number): number {
  return ring(flow.from) && ring(flow.here) ? mix(HOUR_GAP[flow.from] * flow.was, restPx, flow.arrange) : restPx;
}

/** The label's share of white on the way: the first row of the list is lit, a label of the ring is not. */
function labelInk(lit: boolean, t: number): CSSProperties | undefined {
  const { white, litWhite } = TYPE_ROLES.label;
  return lit && litWhite !== undefined ? (inkStyle({ white: mix(white, litWhite, t) }) as CSSProperties) : undefined;
}

/**
 * The three words of a row of Desktop's list on the way from the ring's stack: seated from the row's corner, each
 * between where the stack had it about the hang point and its seat in the row.
 */
export function HourRowWords({ frame, flow, label, value, chance, lit }: { frame: FrameLayout; flow: Flow; label: Value; value: Value; chance?: Value; lit: boolean }) {
  const gap = ring(flow.from) ? HOUR_GAP[flow.from] * flow.was : 0;
  const tops = stackTops({ ...flow, size: 0 }, gap);
  // A seat of the stack, written in the reference px of the layout left so that `Seated` puts it at these px of the frame.
  const hung = (piece: HourPiece): Seat => ({ x: (HOUR_ROW.hang * flow.s) / flow.was, y: tops[piece] / flow.was, align: 'centre' });
  return (
    <>
      <Seated frame={frame} flow={flow} was={hung('label')} here={HOUR_ROW.label}><T role="label" lit={lit} style={labelInk(lit, flow.arrange)}>{label.text}</T></Seated>
      {chance ? <Seated frame={frame} flow={flow} was={hung('chance')} here={HOUR_ROW.chance}><T role="chanceOfRain">{chance.text}</T></Seated> : null}
      <Seated frame={frame} flow={flow} was={hung('value')} here={HOUR_ROW.value}><T role="value">{value.text}</T></Seated>
    </>
  );
}

/**
 * The ring's stack on the way from a row of Desktop's list, or from the other ring's stack. It stays the stack it is
 * at rest (one column, set by the browser) and each word is shifted from where the row had it, a shift that ends at
 * nothing: so the last frame of the move is the layout at rest, to the pixel. `listed`: the hour was a row of the
 * list, and its first row (`lit`); an hour the list did not have is drawn as the stack alone.
 */
export function HourStackWords({ flow, label, value, chance, restGap, listed, lit }: { flow: Flow; label: Value; value: Value; chance?: Value; restGap: number; listed: boolean; lit: boolean }) {
  const gap = stackGap(flow, restGap);
  const left = 1 - flow.arrange;
  const fromRow = flow.from === 'desktop' && listed;
  const tops = stackTops(flow, gap);
  // From the row: a word at the row's left stands `x - hang` from the hang point by its left edge, so its middle is half its own width further; one at the right, half its width nearer.
  const shift = (piece: HourPiece): CSSProperties | undefined => {
    if (!fromRow || left <= 0) return undefined;
    const seat = HOUR_ROW[piece];
    const x = (seat.x - HOUR_ROW.hang) * flow.was * left;
    const own = (seat.align === 'right' ? -50 : 50) * left;
    return { transform: `translate(calc(${x}px + ${own}%), ${(seat.y * flow.was - tops[piece]) * left}px)` };
  };
  return (
    <Sized flow={flow}>
      <span style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap }}>
        <T role="label" style={{ ...shift('label'), ...(fromRow ? labelInk(lit, left) : undefined) }}>{label.text}</T>
        <T role="value" style={shift('value')}>{value.text}</T>
        {chance ? <T role="chanceOfRain" style={shift('chance')}>{chance.text}</T> : null}
      </span>
    </Sized>
  );
}
