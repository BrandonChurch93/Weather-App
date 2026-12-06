// One day of the week row: the day's label over its high and low. The plate
// and its icon above are the world's.
import type { Ink } from '../../frame/ink';
import type { FrameLayout, Value } from '../contract';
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
}

/** The inks a day's column is drawn in, for the limit its block carries (src/ui/frame/ink.ts). */
export function dayColumnInks({ high, low, pop, lit, rows }: Pick<DayColumnProps, 'high' | 'low' | 'pop' | 'lit' | 'rows'>): Ink[] {
  return [lit ? 'label.lit' : 'label', high ? 'value' : null, low ? 'secondLine' : null, pop && rows[3] !== undefined ? 'chanceOfRain' : null];
}

export function DayColumn({ frame, name, high, low, pop, lit, width, form, rows }: DayColumnProps) {
  const mid = width / 2;
  return (
    <Box fill>
      <Put frame={frame} x={mid} y={rows[0]} align="centre"><T role="label" lit={lit}>{name.text}</T></Put>
      {form === 'line' ? (
        <Put frame={frame} x={mid} y={rows[1]} align="centre">
          <span style={{ display: 'flex', alignItems: 'baseline', gap: frame.px(7) }}>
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
