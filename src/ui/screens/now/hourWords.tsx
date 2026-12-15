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
import { lineWide } from '../../frame/typeBox';
import { typeScale } from '../../type/ease';
import { TYPE_ROLES, type TypeLayout } from '../../type/roles';
import type { FrameLayout, Value } from '../contract';
import { clamp, comes, goes, mix, Seated, Sized, type Flow, type Seat } from '../shared/reflow';
import { T } from '../shared/Type';
import { RING_NEAR_SHADOW, TYPE_SHADOW } from '../../type/settings';
import { SHADE_GAIN_VARIABLE, shadeGain } from '../../type/wordFade';

// LAB, scratch ("near shadow carried"): the shadow of every word of the ring (hour, degrees, chance of rain, NOW): the type's one soft shadow and the near one over it.
// The ring's stack wears it at rest (ring.tsx) and inside a move between two layouts (`HourStackWords`): the stack stands on the open scene in both.
const SHADE = `rgb(${TYPE_SHADOW.rgb.join(' ')} / `;
// The lengths of the shadow: the layout's scale, and inside a move the share the type's sizes are eased by (src/ui/type/ease.ts).
const SCALE = 'var(--type-s) * var(--type-shade, 1)';
// The share of each layer: the table's, times the gain a fading word's shadow wears (src/ui/type/wordFade.ts); at rest 1.
const GAIN = 'var(--type-shade-gain, 1)';
/** The ring's shadow with its near layers at `share` of their rest (1: as at rest on the ring; 0: the type's one shadow alone). */
export function ringNear(share: number): CSSProperties {
  return {
    textShadow: [
      `0 calc(${TYPE_SHADOW.downPx}px * ${SCALE}) calc(${TYPE_SHADOW.blurPx}px * ${SCALE}) ${SHADE}calc(${TYPE_SHADOW.share} * ${GAIN}))`,
      ...Array.from({ length: RING_NEAR_SHADOW.times }, () => `0 0 calc(${RING_NEAR_SHADOW.blurPx}px * ${SCALE}) ${SHADE}calc(${RING_NEAR_SHADOW.share * Math.min(Math.max(share, 0), 1)} * ${GAIN}))`),
    ].join(', '),
  };
}
export const RING_NEAR: CSSProperties = ringNear(1);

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

/**
 * The fine line through the dots of the hours list. MEASURED on approved Desktop 01 (2816 x 1584, 2 px to 1): about
 * 2 px wide at half its light, smooth through the six dots, fading in about 15 px over the first dot and out about
 * 15 px under the last; its colour follows the dot's place across, from rgb(164 199 229) at the coolest (x 1222) to
 * rgb(244 199 141) at the warmest (x 1294), the same down a stretch where two hours are as warm (y 284 to 302).
 */
export const TRACE = {
  width: 2,
  past: 15,
  /** Read off the picture half way between two dots and at both ends: how far from the coolest dot's place to the warmest's, and the colour there. */
  colours: [[0, 'rgb(164 199 229)'], [0.14, 'rgb(170 202 228)'], [0.25, 'rgb(185 205 221)'], [0.36, 'rgb(203 211 212)'], [0.625, 'rgb(232 216 190)'], [0.875, 'rgb(239 200 150)'], [1, 'rgb(244 199 141)']],
} as const;

/**
 * The line as one path, reference px inside the list: a smooth curve through the points (each bend takes its slope
 * from its two neighbours), carried past both ends along the end's own slope.
 */
export function tracePath(points: readonly (readonly [number, number])[], past: number): string {
  if (points.length < 2) return '';
  const first = points[0]!;
  const last = points[points.length - 1]!;
  const out = (from: readonly [number, number], to: readonly [number, number]): [number, number] => {
    const length = Math.hypot(to[0] - from[0], to[1] - from[1]) || 1;
    return [to[0] + ((to[0] - from[0]) / length) * past, to[1] + ((to[1] - from[1]) / length) * past];
  };
  const all = [out(points[1]!, first), ...points, out(points[points.length - 2]!, last)];
  let path = `M${all[0]![0]} ${all[0]![1]}`;
  for (let i = 0; i < all.length - 1; i += 1) {
    const p0 = all[Math.max(0, i - 1)]!;
    const p1 = all[i]!;
    const p2 = all[i + 1]!;
    const p3 = all[Math.min(all.length - 1, i + 2)]!;
    path += ` C${p1[0] + (p2[0] - p0[0]) / 6} ${p1[1] + (p2[1] - p0[1]) / 6} ${p2[0] - (p3[0] - p1[0]) / 6} ${p2[1] - (p3[1] - p1[1]) / 6} ${p2[0]} ${p2[1]}`;
  }
  return path;
}

/** The line's points, reference px inside the list: each row's dot, at the row's middle (an hour with no dot has no point). */
export function tracePoints(dots: readonly (number | null)[]): [number, number][] {
  return dots.flatMap((dot, i): [number, number][] => (dot === null ? [] : [[dot, i * HOUR_LIST.step + HOUR_LIST.step / 2]]));
}

/**
 * One row's piece of the line, inside a move between two layouts: the whole line as the list draws it at rest, seen
 * through the band from this row's dot down to the next row's (the first row has the line's beginning over its dot
 * too, the last row its end). Six pieces are the line, so a row that goes takes its piece with it and the line never
 * stands without its dots (SEEN on full size stills, Dec 9, 2026, 12:50 PM MT: the one line went about 10 frames
 * before the first row). Each piece runs half a px under the next row's dot's middle, where the dot covers the seam.
 * `px`: a length of the list in px of the frame; `left`: the list's left edge from the piece's own corner.
 */
export function HourTrace({ dots, row, px, left }: { dots: readonly (number | null)[]; row: number; px: (n: number) => number; left: number }) {
  const points = tracePoints(dots);
  if (points.length < 2) return null;
  const middle = (i: number): number => i * HOUR_LIST.step + HOUR_LIST.step / 2;
  const first = points[0]![1];
  const last = points[points.length - 1]![1];
  const reach = TRACE.past + TRACE.width;
  const top = row === 0 ? Math.min(first, middle(0)) - reach : middle(row);
  const bottom = row === dots.length - 1 ? Math.max(last, middle(row)) + reach : middle(row + 1) + 0.5;
  const high = HOUR_LIST.step * dots.length;
  const id = (name: string): string => `hours-trace-${name}-${row}`;
  return (
    <svg data-trace="" aria-hidden="true" width={px(HOUR_LIST.width)} height={px(bottom - top)} viewBox={`0 ${top} ${HOUR_LIST.width} ${bottom - top}`} style={{ position: 'absolute', left: px(left), top: px(top - row * HOUR_LIST.step), overflow: 'hidden', pointerEvents: 'none' }}>
      <defs>
        <linearGradient id={id('colour')} gradientUnits="userSpaceOnUse" x1={HOUR_LIST.dotCool} y1={0} x2={HOUR_LIST.dotWarm} y2={0}>
          {TRACE.colours.map(([offset, colour]) => <stop key={colour} offset={offset} stopColor={colour} />)}
        </linearGradient>
        <linearGradient id={id('ends')} gradientUnits="userSpaceOnUse" x1={0} y1={first - TRACE.past} x2={0} y2={last + TRACE.past}>
          <stop offset={0} stopColor="#000" />
          <stop offset={TRACE.past / (last - first + 2 * TRACE.past)} stopColor="#fff" />
          <stop offset={1 - TRACE.past / (last - first + 2 * TRACE.past)} stopColor="#fff" />
          <stop offset={1} stopColor="#000" />
        </linearGradient>
        <mask id={id('mask')} maskUnits="userSpaceOnUse" x={0} y={-TRACE.past} width={HOUR_LIST.width} height={high + 2 * TRACE.past}>
          <rect x={0} y={-TRACE.past} width={HOUR_LIST.width} height={high + 2 * TRACE.past} fill={`url(#${id('ends')})`} />
        </mask>
      </defs>
      <path d={tracePath(points, TRACE.past)} fill="none" stroke={`url(#${id('colour')})`} strokeWidth={TRACE.width} strokeLinecap="round" mask={`url(#${id('mask')})`} />
    </svg>
  );
}

export type HourPiece = 'label' | 'value' | 'chance';
const ROLE = { label: 'label', value: 'value', chance: 'chanceOfRain' } as const;
const ring = (layout: TypeLayout): layout is 'ipad' | 'iphone' => layout !== 'desktop';

/** A role's size in px of the frame at this instant of the move: the px the layout left drew, eased to this one's (src/ui/type/ease.ts). */
function sizePx(piece: HourPiece, flow: Flow): number {
  const size = TYPE_ROLES[ROLE[piece]].size;
  return mix(size[flow.from] * typeScale(flow.from, flow.rests?.[0] ?? flow.was), size[flow.here] * typeScale(flow.here, flow.rests?.[1] ?? flow.s), flow.size);
}

/** The tops of the stack's three lines under its hang point, px of the frame: each line is as tall as its type (`T` sets a line of 1). */
export function stackTops(flow: Flow, gapPx: number): Record<HourPiece, number> {
  const value = sizePx('label', flow) + gapPx;
  return { label: 0, value, chance: value + sizePx('value', flow) + gapPx };
}

/** The gap of the ring's stack in px of the frame, between the two rings' own where both layouts have a ring. */
export function stackGap(flow: Flow, restPx: number): number {
  // One way (`Flow.rests`): the gap goes between its px at the two rests, as the sizes do; `restPx` is the layout drawn's gap at the scale of the instant.
  const rest = flow.rests ? (restPx * flow.rests[1]) / flow.s : restPx;
  return ring(flow.from) && ring(flow.here) ? mix(HOUR_GAP[flow.from] * (flow.rests?.[0] ?? flow.was), rest, flow.arrange) : rest;
}

/** The hour of the clock face a written time stands at: "8 PM" gives 8, "7:42 PM" gives 7.7. */
export function onFace(text: string): number | null {
  const found = /^(\d{1,2})(?::(\d{2}))?/.exec(text);
  return found ? (Number(found[1]) % 12) + (found[2] ? Number(found[2]) / 60 : 0) : null;
}

/**
 * The faces of a ring whose chance of rain stands BESIDE the temperature, on its line, and not under it (fault 449).
 * MEASURED on a page opened on iPad under rain (Dec 11, 2026, about 10:40 PM MT, 1194 x 834): the lowest hour's third
 * line ends at y 643 and the top ray of a sun in the week row under it stands at y 640, so the percent lay on the ray;
 * approved iPad 01 has two lines there, ending 13 px over the ray. The hours beside it end at y 622 and stand. On
 * iPhone the lowest hour's third line stands 8 px clear of the row, so its list is empty.
 */
export const CHANCE_BESIDE: Record<'ipad' | 'iphone', readonly number[]> = { ipad: [6], iphone: [] };
/** The gap from the temperature to a chance of rain beside it, a share of the temperature's size (6 px at 17). */
export const CHANCE_BESIDE_GAP = 0.35;
/** How far down a line of 1 Inter's baseline lies, a share of the size (ascender 0.969, descender 0.241 of the em). */
const BASELINE = 0.864;

/** Whether this layout's ring sets this hour's chance of rain beside its temperature. */
export function chanceBeside(layout: string, label: string): boolean {
  const face = onFace(label);
  const faces = (CHANCE_BESIDE as Record<string, readonly number[] | undefined>)[layout];
  return face !== null && faces !== undefined && faces.includes(face);
}

/**
 * The seat of a chance of rain hung from the temperature's own box: at share 0 under its middle, where the stack's
 * third line is; at share 1 beside its right end, on its baseline. Between the two rings' forms it goes from one to the other.
 */
export function chanceSeat(share: number, valuePx: number, chancePx: number, gapPx: number): CSSProperties {
  return {
    position: 'absolute',
    left: `calc(${50 + 50 * share}% + ${Math.floor(CHANCE_BESIDE_GAP * valuePx * share * 1000 + 0.5) / 1000}px)`,
    top: Math.floor(mix(valuePx + gapPx, (valuePx - chancePx) * BASELINE, share) * 1000 + 0.5) / 1000,
    transform: share < 1 ? `translateX(${-50 * (1 - share)}%)` : undefined,
    whiteSpace: 'nowrap',
  };
}

/** The share of a move's size clock over which the chance of rain goes from, or comes to, the ring's stack. */
export const CHANCE_ON_RING = 0.1;
const seen = (shown: number): CSSProperties | undefined => (shown < 1 ? { opacity: shown } : undefined);

/**
 * The three words of a row of Desktop's list on the way from the ring's stack, seated from the row's corner: the
 * temperature between where the stack had it about the hang point and its seat in the row; the label out at the
 * stack over the first half and in at the row's left over the second; the chance of rain in with the label.
 */
export function HourRowWords({ frame, flow, label, value, chance, lit }: { frame: FrameLayout; flow: Flow; label: Value; value: Value; chance?: Value; lit: boolean }) {
  const gap = ring(flow.from) ? HOUR_GAP[flow.from] * (flow.rests?.[0] ?? flow.was) : 0;
  const tops = stackTops({ ...flow, size: 0 }, gap);
  // A seat of the stack, written in the reference px of the layout left so that `Seated` puts it at these px of the frame.
  const hung = (piece: HourPiece): Seat => ({ x: (HOUR_ROW.hang * flow.s) / flow.was, y: tops[piece] / flow.was, align: 'centre' });
  // A chance of rain the ring had beside its temperature (`CHANCE_BESIDE`) goes out where it stood: right of the temperature, on its baseline.
  const start: Flow = { ...flow, size: 0 };
  const besideWas: Seat | null = chanceBeside(flow.from, label.text)
    ? { x: (HOUR_ROW.hang * flow.s + (lineWide(value.text, 1) / 2 + CHANCE_BESIDE_GAP) * sizePx('value', start)) / flow.was, y: (tops.value + (sizePx('value', start) - sizePx('chance', start)) * BASELINE) / flow.was }
    : null;
  const closed = flow.arrange < 0.5;
  // LAB, scratch ("near shadow carried"): a word still hung at the ring's seat stands on the open scene and wears the ring's shadow; the temperature loses the near layers as it rides to the row.
  const fromRing = ring(flow.from);
  // The ring's chance of rain leaves the stack on the move's own clock, not the row's: `goes` of this flow is 1 - size / CHANCE_ON_RING.
  const leaving: Flow = { ...flow, arrange: clamp(flow.size / (2 * CHANCE_ON_RING)) };
  return (
    <>
      {closed
        ? <Seated frame={frame} flow={flow} was={hung('label')} here={null}><T role="label" style={fromRing ? RING_NEAR : undefined}>{label.text}</T></Seated>
        : <Seated frame={frame} flow={flow} was={null} here={HOUR_ROW.label}><T role="label" lit={lit}>{label.text}</T></Seated>}
      {chance
        ? closed
          ? <Seated frame={frame} flow={leaving} was={besideWas ?? hung('chance')} here={null}><T role="chanceOfRain" style={fromRing ? RING_NEAR : undefined}>{chance.text}</T></Seated>
          : <Seated frame={frame} flow={flow} was={null} here={HOUR_ROW.chance}><T role="chanceOfRain">{chance.text}</T></Seated>
        : null}
      <Seated frame={frame} flow={flow} was={hung('value')} here={HOUR_ROW.value}><T role="value" style={fromRing ? ringNear(1 - flow.arrange) : undefined}>{value.text}</T></Seated>
    </>
  );
}

/**
 * The ring's stack on the way from a row of Desktop's list, or from the other ring's stack. It stays the stack it is
 * at rest (one column, set by the browser), so the last frame of the move is the layout at rest, to the pixel. From
 * a row: the temperature is shifted from where the row had it by a shift that ends at nothing; the label and the
 * chance of rain stand at the row's seats and go out over the first half; the label comes in at the top of the stack
 * over the second, the chance under the temperature over the move's last tenth. `listed`: the hour was a row of the
 * list, and its first row (`lit`); an hour the list did not have is drawn as the stack alone. `marks`: the list's
 * dots (where across each row) and which row this hour was; its dot, its rule and its piece of the line: they are the list's, so they stand where the row had
 * them while the row is open and go out with its label, and the list drops nothing at the flip.
 */
export function HourStackWords({ flow, label, value, chance, restGap, listed, lit, marks, seen: shown = 1, besideHere: besideGiven, besideWas: wasGiven }: { flow: Flow; label: Value; value: Value; chance?: Value; restGap: number; listed: boolean; lit: boolean; /** The ring drawn sets this hour's chance of rain beside its temperature by a rule of its own (ring.tsx, `lowHourGrow`); left out, the layout's list says (`CHANCE_BESIDE`). */ besideHere?: boolean; /** The same of the layout left. */ besideWas?: boolean; /** How much of the hour is seen where it gives way inside the move (`Reflow.seen`, src/ui/frame/clocks.ts `HOUR_YIELDS`); left out, whole. */ seen?: number; marks?: { dots: readonly (number | null)[]; row: number; under?: number } | null }) {
  const gap = stackGap(flow, restGap);
  const left = 1 - flow.arrange;
  const fromRow = flow.from === 'desktop' && listed;
  const open = fromRow && flow.arrange < 0.5;
  const tops = stackTops(flow, gap);
  // A length of the list, reference px of Desktop, in px of the frame as the layout left drew it.
  const old = (n: number): number => n * flow.was;
  const dot = HOUR_DOT[lit ? 'lit' : 'rest'];
  const at = marks ? marks.dots[marks.row] ?? null : null;
  // The list's line under the row's foot: whole above the foot, `under` of it below (ring.tsx says how much; left out, whole).
  const under = marks?.under ?? 1;
  const cut = `linear-gradient(#000 ${old(HOUR_LIST.step)}px, rgb(0 0 0 / ${under}) ${old(HOUR_LIST.step)}px)`;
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
  // LAB (the lead's ruling of 2:15 AM MT, Dec 10, 2026, road (iv)): an hour that gives way to a word passing over it fades where it stands, its letters by the
  // frame's share and their shadow by the type's curve (src/ui/type/wordFade.ts): the letters times 1.25, capped at 1, so no shadow stands with no letters.
  // The chance of rain beside the temperature (`CHANCE_BESIDE`): as much as the layout drawn has it so, and the one left had it. From a row it stands at the row's seat while the row is open.
  const besideHere = besideGiven ?? chanceBeside(flow.here, label.text);
  const besideWas = wasGiven ?? chanceBeside(flow.from, label.text);
  const beside = besideHere && besideWas ? 1 : besideHere ? (ring(flow.from) ? flow.arrange : 1) : besideWas ? 1 - flow.arrange : 0;
  const hangs = (besideHere || besideWas) && !open;
  const chanceStyle: CSSProperties = { ...RING_NEAR, ...crossed('chance', clamp((flow.size - (1 - CHANCE_ON_RING)) / CHANCE_ON_RING)) };
  const yielded: CSSProperties | undefined = shown < 1 ? { opacity: shown, [SHADE_GAIN_VARIABLE as string]: Math.floor(shadeGain(shown) * 10000 + 0.5) / 10000 } : undefined;
  return (
    <Sized flow={flow}>
      <span data-seen={shown < 1 ? Math.floor(shown * 1000 + 0.5) / 1000 : undefined} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap, position: open && marks ? 'relative' : undefined, ...yielded }}>
        {open && marks ? (
          <span data-goes="" style={{ position: 'absolute', left: '50%', top: 0, ...seen(goes(flow)) }}>
            {/* The row's piece of the line runs on to the next row's dot: under the row's foot it is seen as much as the next row is (`under`), so it ends at the foot of the last row still seen. */}
            {under < 1 ? (
              <span data-under="" style={{ position: 'absolute', left: old(-HOUR_ROW.hang), top: 0, width: old(HOUR_LIST.width), height: old(2 * HOUR_LIST.step), pointerEvents: 'none', maskImage: cut, WebkitMaskImage: cut }}>
                <HourTrace dots={marks.dots} row={marks.row} px={old} left={0} />
              </span>
            ) : (
              <HourTrace dots={marks.dots} row={marks.row} px={old} left={-HOUR_ROW.hang} />
            )}
            {at !== null ? <span data-dot="" style={{ position: 'absolute', left: old(at - HOUR_ROW.hang - dot.ends), top: old(HOUR_LIST.step / 2 - dot.ends), width: old(2 * dot.ends), height: old(2 * dot.ends), borderRadius: '50%', background: dotLight(dot, old) }} /> : null}
            {marks.row < marks.dots.length - 1 ? <span data-hairline="" style={{ position: 'absolute', left: old(-HOUR_ROW.hang), top: old(HOUR_LIST.step), width: old(HOUR_LIST.width), height: 1, background: 'rgb(255 255 255 / 0.18)' }} /> : null}
          </span>
        ) : null}
        <T role="label" lit={open && lit} style={{ ...RING_NEAR, ...crossed('label', comes(flow)) }}>{label.text}</T>
        {chance && hangs ? (
          <span style={{ position: 'relative', display: 'flex' }}>
            <T role="value" style={{ ...RING_NEAR, ...shift('value', left) }}>{value.text}</T>
            <span data-beside={Math.floor(beside * 1000 + 0.5) / 1000} style={chanceSeat(beside, sizePx('value', flow), sizePx('chance', flow), gap)}><T role="chanceOfRain" style={chanceStyle}>{chance.text}</T></span>
          </span>
        ) : (
          <>
            <T role="value" style={{ ...RING_NEAR, ...shift('value', left) }}>{value.text}</T>
            {chance ? <T role="chanceOfRain" style={chanceStyle}>{chance.text}</T> : null}
          </>
        )}
      </span>
    </Sized>
  );
}
