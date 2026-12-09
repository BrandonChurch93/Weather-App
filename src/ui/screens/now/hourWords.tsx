// An hour's words inside a move between two layouts (fault 340; ../shared/reflow.tsx). An hour has two forms: on the
// ring (iPad, iPhone) a stack hung by the middle of its top, the label over the temperature over the chance of rain;
// in Desktop's list a row, the label at the left, the chance of rain 100 px in, the temperature at the right. The
// three words are in both, and none is ever drawn twice:
//   the temperature RIDES between its two seats: both are right of the row's icon, so its way crosses nothing;
//   the label CROSSES IN PLACE: its two seats are on the two sides of the icon, so a ride would carry it over the
//     icon (MEASURED on the picture of frame 542, Dec 9, 2026, 11:38 AM MT: 1 PM, 2 PM, 4 PM, 5 PM and 6 PM lay on
//     their icons half way). It goes out whole where it stands over the first half and comes in at its new seat
//     over the second;
//   the chance of rain is of the ring and of the row but NOT of the narrow stack that travels (the frame's ruling,
//     11:37 AM MT: label over temperature is 34.5 px tall and fits the list's pitch of 36, with the chance under it
//     the stack is 53): it goes or comes with the row's closing or opening, and at the ring's end of a move it goes
//     or comes under the temperature over a tenth of the move, where the ring's hours still stand far apart.
//
// The two forms are tied at one point: the middle of the stack's top stands `HOUR_ROW.hang` px from the row's left,
// at the row's top. That is 41 px right of the middle of the row's icon (the icon is 30 px wide from x 62), so the
// stack stands beside the icon as it stands beside its sun on the ring's right side, and no word lies on the icon:
// MEASURED on the first picture of the move (Dec 9, 2026, 11:29 AM MT), hung on the icon's own middle the label and
// the temperature lay over it. The frame carries the part's corner so that the icon follows the hour's sculpture.

import type { CSSProperties } from 'react';
import { typeScale } from '../../type/ease';
import { TYPE_ROLES, type TypeLayout } from '../../type/roles';
import type { FrameLayout, Value } from '../contract';
import { comes, goes, Seated, Sized, type Flow, type Seat } from '../shared/reflow';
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

/** The list's own lengths, reference px of Desktop: a row's width and height, and where across the row the coolest and the warmest hour's dot stand. */
export const HOUR_LIST = { width: 300, step: 36, dotCool: 164, dotWarm: 236 } as const;

/**
 * The dots, MEASURED on the same picture along a line through each centre: a white disc, a pale ring round it and a
 * warm glow that thins to nothing. Each entry: the disc's radius, the ring's colour and outer radius, the glow's
 * colour and its strength at a radius, and where it ends; reference px. The glow is drawn here, in the interface.
 */
export const HOUR_DOT = {
  rest: { disc: 4, ring: ['255 237 210', 0.35, 6], glow: '255 215 160', falls: [[7, 0.155], [8.5, 0.107], [10, 0.07], [11.5, 0.05], [13, 0.016]], ends: 15 },
  lit: { disc: 5, ring: ['255 228 196', 0.5, 7.5], glow: '255 215 170', falls: [[8.5, 0.31], [10, 0.25], [11.5, 0.2], [13, 0.15], [14.5, 0.11], [16, 0.08], [20, 0.03]], ends: 24 },
} as const;

/** One dot as a round picture: disc, ring and glow from the centre outward. */
export function dotLight(dot: (typeof HOUR_DOT)['rest' | 'lit'], px: (n: number) => number): string {
  const [ring, strength, outer] = dot.ring;
  const stops = [
    `#fff ${px(dot.disc - 0.25)}px`,
    `rgb(${ring} / ${strength}) ${px(dot.disc + 0.25)}px`,
    `rgb(${ring} / ${strength}) ${px(outer - 0.25)}px`,
    ...dot.falls.map(([radius, alpha]) => `rgb(${dot.glow} / ${alpha}) ${px(radius)}px`),
    `rgb(${dot.glow} / 0) ${px(dot.ends)}px`,
  ];
  return `radial-gradient(circle, #fff 0, ${stops.join(', ')})`;
}

/** Where across its row each hour's dot stands, by the rows' temperatures (null: an hour with no number has no dot). */
export function dotPlaces(raws: readonly (number | null)[]): (number | null)[] {
  const known = raws.filter((n): n is number => n !== null);
  const cool = Math.min(...known);
  const warm = Math.max(...known);
  return raws.map((raw) => (raw === null ? null : HOUR_LIST.dotCool + (warm === cool ? 0.5 : (raw - cool) / (warm - cool)) * (HOUR_LIST.dotWarm - HOUR_LIST.dotCool)));
}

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

/** The share of a move's size clock over which the chance of rain goes from, or comes to, the ring's stack. */
export const CHANCE_ON_RING = 0.1;
const clamp = (n: number): number => (n < 0 ? 0 : n > 1 ? 1 : n);
const seen = (shown: number): CSSProperties | undefined => (shown < 1 ? { opacity: shown } : undefined);

/**
 * The three words of a row of Desktop's list on the way from the ring's stack, seated from the row's corner: the
 * temperature between where the stack had it about the hang point and its seat in the row; the label out at the
 * stack over the first half and in at the row's left over the second; the chance of rain in with the label.
 */
export function HourRowWords({ frame, flow, label, value, chance, lit }: { frame: FrameLayout; flow: Flow; label: Value; value: Value; chance?: Value; lit: boolean }) {
  const gap = ring(flow.from) ? HOUR_GAP[flow.from] * flow.was : 0;
  const tops = stackTops({ ...flow, size: 0 }, gap);
  // A seat of the stack, written in the reference px of the layout left so that `Seated` puts it at these px of the frame.
  const hung = (piece: HourPiece): Seat => ({ x: (HOUR_ROW.hang * flow.s) / flow.was, y: tops[piece] / flow.was, align: 'centre' });
  const closed = flow.arrange < 0.5;
  // The ring's chance of rain leaves the stack on the move's own clock, not the row's: `goes` of this flow is 1 - size / CHANCE_ON_RING.
  const leaving: Flow = { ...flow, arrange: clamp(flow.size / (2 * CHANCE_ON_RING)) };
  return (
    <>
      {closed
        ? <Seated frame={frame} flow={flow} was={hung('label')} here={null}><T role="label">{label.text}</T></Seated>
        : <Seated frame={frame} flow={flow} was={null} here={HOUR_ROW.label}><T role="label" lit={lit}>{label.text}</T></Seated>}
      {chance
        ? closed
          ? <Seated frame={frame} flow={leaving} was={hung('chance')} here={null}><T role="chanceOfRain">{chance.text}</T></Seated>
          : <Seated frame={frame} flow={flow} was={null} here={HOUR_ROW.chance}><T role="chanceOfRain">{chance.text}</T></Seated>
        : null}
      <Seated frame={frame} flow={flow} was={hung('value')} here={HOUR_ROW.value}><T role="value">{value.text}</T></Seated>
    </>
  );
}

/**
 * The ring's stack on the way from a row of Desktop's list, or from the other ring's stack. It stays the stack it is
 * at rest (one column, set by the browser), so the last frame of the move is the layout at rest, to the pixel. From
 * a row: the temperature is shifted from where the row had it by a shift that ends at nothing; the label and the
 * chance of rain stand at the row's seats and go out over the first half; the label comes in at the top of the stack
 * over the second, the chance under the temperature over the move's last tenth. `listed`: the hour was a row of the
 * list, and its first row (`lit`); an hour the list did not have is drawn as the stack alone. `marks`: the row's own
 * dot (where across the row) and whether a rule lay under it: they are the list's, so they stand where the row had
 * them while the row is open and go out with its label, and the list drops nothing at the flip.
 */
export function HourStackWords({ flow, label, value, chance, restGap, listed, lit, marks }: { flow: Flow; label: Value; value: Value; chance?: Value; restGap: number; listed: boolean; lit: boolean; marks?: { dot: number | null; rule: boolean } | null }) {
  const gap = stackGap(flow, restGap);
  const left = 1 - flow.arrange;
  const fromRow = flow.from === 'desktop' && listed;
  const open = fromRow && flow.arrange < 0.5;
  const tops = stackTops(flow, gap);
  // A length of the list, reference px of Desktop, in px of the frame as the layout left drew it.
  const old = (n: number): number => n * flow.was;
  const dot = HOUR_DOT[lit ? 'lit' : 'rest'];
  // From the row: a word at the row's left stands `x - hang` from the hang point by its left edge, so its middle is half its own width further; one at the right, half its width nearer.
  const shift = (piece: HourPiece, share: number): CSSProperties | undefined => {
    if (!fromRow || share <= 0) return undefined;
    const seat = HOUR_ROW[piece];
    const x = (seat.x - HOUR_ROW.hang) * flow.was * share;
    const own = (seat.align === 'right' ? -50 : 50) * share;
    return { transform: `translate(calc(${x}px + ${own}%), ${(seat.y * flow.was - tops[piece]) * share}px)` };
  };
  // A word that crosses in place: at the row's seat while it goes, at the stack's own while it comes; never at both.
  const crossed = (piece: HourPiece, coming: number): CSSProperties | undefined => {
    if (!fromRow) return undefined;
    return open ? { ...shift(piece, 1), ...seen(goes(flow)) } : seen(coming);
  };
  return (
    <Sized flow={flow}>
      <span style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap, position: open && marks ? 'relative' : undefined }}>
        {open && marks ? (
          <span data-goes="" style={{ position: 'absolute', left: '50%', top: 0, ...seen(goes(flow)) }}>
            {marks.dot !== null ? <span data-dot="" style={{ position: 'absolute', left: old(marks.dot - HOUR_ROW.hang - dot.ends), top: old(HOUR_LIST.step / 2 - dot.ends), width: old(2 * dot.ends), height: old(2 * dot.ends), borderRadius: '50%', background: dotLight(dot, old) }} /> : null}
            {marks.rule ? <span data-hairline="" style={{ position: 'absolute', left: old(-HOUR_ROW.hang), top: old(HOUR_LIST.step), width: old(HOUR_LIST.width), height: 1, background: 'rgb(255 255 255 / 0.18)' }} /> : null}
          </span>
        ) : null}
        <T role="label" lit={open && lit} style={crossed('label', comes(flow))}>{label.text}</T>
        <T role="value" style={shift('value', left)}>{value.text}</T>
        {chance ? <T role="chanceOfRain" style={crossed('chance', clamp((flow.size - (1 - CHANCE_ON_RING)) / CHANCE_ON_RING))}>{chance.text}</T> : null}
      </span>
    </Sized>
  );
}
