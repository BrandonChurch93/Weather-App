// One day of the week row: the day's label over its high and low. The plate
// and its icon above are the world's.
import type { Ink } from '../../frame/ink';
import type { FrameLayout, Value } from '../contract';
import { roleSize, lineWide } from '../../frame/typeBox';
import { easedSize, typeScale } from '../../type/ease';
import { PICTURE_TRACKING_EM } from '../../type/settings';
import { typeWidth } from '../../type/width';
import type { TypeLayout } from '../../type/roles';
import { fromOld, Seated, Sized, turned, type Flow, type Seat } from './reflow';
import { Box, Put, T } from './Type';

export interface DayColumnProps {
  frame: FrameLayout;
  name: Value;
  high?: Value;
  low?: Value;
  /** TODAY is full white. */
  lit: boolean;
  /** Width of the column, reference px. */
  width: number;
  /** The chance of rain, on a fourth row; a day without one leaves the row empty so the rows line up. */
  pop?: Value;
  /** `line`: high and low on one line. `stack`: high over low. */
  form: 'line' | 'stack';
  /** Tops of the rows inside the column, reference px: label, high, low (low is used by `stack`), and the chance of rain. */
  rows: readonly [number, number, number, number?];
  /** The move between two layouts the column is in (reflow.tsx), and the arrangement the layout left set it in. Left out: at rest. */
  flow?: Flow | null;
  was?: DayArrangement;
}

/** How a layout arranges a day on Now: its form and the tops of its rows, reference px. */
export interface DayArrangement { form: 'line' | 'stack'; rows: readonly [number, number, number] }

/** The room between the high and the low on one line, reference px. */
const PAIR_GAP = 7;
/**
 * Where the letters' line stands under the top of a line of type set on its own height, as a share of the size: Inter's
 * ascent 0.96875 and descent 0.2412 centred on a line of 1 (the font's own table). The high and the low of one line
 * stand on one such line, so the low's top is under the high's by this share of the two sizes' difference.
 */
const LETTERS_LINE = (1 - (0.96875 + 0.2412)) / 2 + 0.96875;

/**
 * Where the BROWSER sets the letters' line under the top of a line set on its own height, real px at a size in real px:
 * it rounds the font's rise and fall to whole px at the size and floors the half lead, so the line is on a whole px and
 * not at the true share (MEASURED Dec 9, 2026: at 15 and 12 px the low's line is 3 px under the high's, the share says
 * 2.59; at 17 and 13 px 3 px, the share says 3.455). A size is taken to the browser's 1/64 px first.
 */
function lettersLineDrawn(size: number): number {
  const px = Math.round(size * 64) / 64;
  const rise = Math.round(0.96875 * px), fall = Math.round(0.2412 * px);
  return rise + Math.floor((px - rise - fall) / 2);
}

/**
 * The seats of a day's three pieces in an arrangement, from the column's CENTRE LINE and top, px of that layout's
 * reference frame, each piece centred on its x. In the line form the pair is centred as one: the widths are the
 * font's own advances (src/ui/type/width.ts), so a seat here is the type's to a fraction of a px.
 */
export function daySeats(layout: TypeLayout, { form, rows }: DayArrangement, high: string | undefined, low: string | undefined, sizes?: { value: number; secondLine: number; s?: number }): { name: Seat; high: Seat; low: Seat } {
  const name: Seat = { x: 0, y: rows[0], align: 'centre' };
  if (form === 'stack') return { name, high: { x: 0, y: rows[1], align: 'centre' }, low: { x: 0, y: rows[2], align: 'centre' } };
  // `sizes`: the two sizes as they are DRAWN at this instant of a move (the block wears eased sizes), where they are not the layout's own.
  const valueSize = sizes?.value ?? roleSize('value', layout);
  const secondSize = sizes?.secondLine ?? roleSize('secondLine', layout);
  // The pair as the browser sets it: the high in the value's own spacing (every letter, the last too), the low in its own weight.
  const highWide = lineWide(high, valueSize) + (high ? [...high].length * PICTURE_TRACKING_EM.value * valueSize : 0);
  const lowWide = low ? typeWidth(low, secondSize, 500) : 0;
  const gap = high && low ? PAIR_GAP : 0;
  // `sizes.s`: the frame's scale under this layout at the instant. With it the low's line under the high's is the one the
  // browser draws at those real sizes, in this layout's px; without it, the font's own share.
  const real = sizes?.s === undefined ? undefined : typeScale(layout, sizes.s);
  const drop = real === undefined || sizes?.s === undefined ? LETTERS_LINE * (valueSize - secondSize) : (lettersLineDrawn(valueSize * real) - lettersLineDrawn(secondSize * real)) / sizes.s;
  return {
    name,
    high: { x: -(gap + lowWide) / 2, y: rows[1], align: 'centre' },
    low: { x: (highWide + gap) / 2, y: rows[1] + drop, align: 'centre' },
  };
}

/** The inks a day's column is drawn in, for the limit its block carries (src/ui/frame/ink.ts). */
export function dayColumnInks({ high, low, pop, lit, rows }: Pick<DayColumnProps, 'high' | 'low' | 'pop' | 'lit' | 'rows'>): Ink[] {
  return [lit ? 'label.lit' : 'label', high ? 'value' : null, low ? 'secondLine' : null, pop && rows[3] !== undefined ? 'chanceOfRain' : null];
}

/**
 * The column inside a move between two layouts: the three pieces between their two seats, about the column's centre
 * line, which the frame keeps on the day's platform. Arriving at the line form the pair stays the pair it is at rest
 * (one line, set by the browser) and each of the two is shifted from where the old form had it, a shift that ends at
 * nothing: so the last frame of the move is the layout at rest, to the pixel.
 */
function DayInMove({ frame, name, high, low, lit, width, form, rows, flow, was }: DayColumnProps & { flow: Flow; was: DayArrangement }) {
  const mid = width / 2;
  const layout = flow.here;
  // The line the browser sets at this instant is set in the sizes the block WEARS (`Sized`), not yet the layout's own: the
  // seats of the pair are reckoned in those, or the pair begins the move apart from where the layout left had it
  // (MEASURED Dec 9, 2026, iPhone to iPad at the first instant: each high 6.8 px left, each low 8.1 px right and 1.9 px down).
  const side = { layout: flow.from, s: flow.was }, arrived = { layout, s: flow.s };
  const worn = (role: 'value' | 'secondLine'): number => easedSize(roleSize(role, flow.from), roleSize(role, layout), side, arrived, flow.size);
  const here = daySeats(layout, { form, rows: [rows[0], rows[1], rows[2]] }, high?.text, low?.text, { value: worn('value'), secondLine: worn('secondLine'), s: flow.s });
  const old = daySeats(flow.from, was, high?.text, low?.text, { value: roleSize('value', flow.from), secondLine: roleSize('secondLine', flow.from), s: flow.was });
  // A seat of the old form in this layout's own px, from the column's left: the centre line is the one both share.
  const seat = (at: Seat): Seat => ({ x: at.x + (mid * flow.s) / flow.was, y: at.y, align: 'centre' });
  const put = (at: Seat): Seat => ({ x: at.x + mid, y: at.y, align: 'centre' });
  // The high and the low turn between the stack and the line (reflow.tsx, `turned`): where both layouts have one form, one clock.
  const { across, rise } = was.form === form ? { across: flow, rise: flow } : turned(flow, was.form === 'stack' ? 'column' : 'line');
  const shift = (from: Seat, to: Seat): string => `translate(${frame.px((fromOld(from.x, flow) - to.x) * (1 - across.arrange))}px, ${frame.px((fromOld(from.y, flow) - to.y) * (1 - rise.arrange))}px)`;
  return (
    <Sized flow={flow}>
      <Box fill>
        <Seated frame={frame} flow={flow} was={seat(old.name)} here={put(here.name)}><T role="label" lit={lit}>{name.text}</T></Seated>
        {form === 'line' ? (
          <Put frame={frame} x={mid} y={rows[1]} align="centre">
            <span style={{ display: 'flex', alignItems: 'baseline', gap: frame.px(PAIR_GAP) }}>
              {high ? <T role="value" style={{ transform: shift(old.high, here.high) }}>{high.text}</T> : null}
              {low ? <T role="secondLine" style={{ transform: shift(old.low, here.low) }}>{low.text}</T> : null}
            </span>
          </Put>
        ) : (
          <>
            {high ? <Seated frame={frame} flow={across} rise={rise} was={seat(old.high)} here={put(here.high)}><T role="value">{high.text}</T></Seated> : null}
            {low ? <Seated frame={frame} flow={across} rise={rise} was={seat(old.low)} here={put(here.low)}><T role="secondLine">{low.text}</T></Seated> : null}
          </>
        )}
      </Box>
    </Sized>
  );
}

export function DayColumn(props: DayColumnProps) {
  const { frame, name, high, low, pop, lit, width, form, rows, flow, was } = props;
  if (flow && was) return <DayInMove {...props} flow={flow} was={was} />;
  const mid = width / 2;
  return (
    <Box fill>
      <Put frame={frame} x={mid} y={rows[0]} align="centre"><T role="label" lit={lit}>{name.text}</T></Put>
      {form === 'line' ? (
        <Put frame={frame} x={mid} y={rows[1]} align="centre">
          <span style={{ display: 'flex', alignItems: 'baseline', gap: frame.px(PAIR_GAP) }}>
            {high ? <T role="value">{high.text}</T> : null}
            {low ? <T role="secondLine">{low.text}</T> : null}
          </span>
        </Put>
      ) : (
        <>
          {high ? <Put frame={frame} x={mid} y={rows[1]} align="centre"><T role="value">{high.text}</T></Put> : null}
          {low ? <Put frame={frame} x={mid} y={rows[2]} align="centre"><T role="secondLine">{low.text}</T></Put> : null}
        </>
      )}
      {pop && rows[3] !== undefined ? <Put frame={frame} x={mid} y={rows[3]} align="centre"><T role="chanceOfRain">{pop.text}</T></Put> : null}
    </Box>
  );
}
