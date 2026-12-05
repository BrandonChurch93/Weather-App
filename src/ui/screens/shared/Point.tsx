// A label over a value, centred on a point: an hour on the ribbon, an hour
// round the ring. A third line (the chance of rain) is optional.
import type { FrameLayout } from '../contract';
import { T } from './Type';

export function Point({ frame, label, value, third, lit = false, gap = 5 }: { frame: FrameLayout; label: string; value: string; third?: string; lit?: boolean; gap?: number }) {
  return (
    <span style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: frame.px(gap) }}>
      <T role="label" lit={lit}>{label}</T>
      <T role="value">{value}</T>
      {third ? <T role="chanceOfRain">{third}</T> : null}
    </span>
  );
}
