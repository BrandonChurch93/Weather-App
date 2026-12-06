// The first hour Now shows (kit/spec/SCREENS.md 4, Now's rules: "The hours start at the next whole hour after now";
// Equal 28: "the first hour label on Now is the first whole hour after `place.time`"). `hour[0]` is NOW and `hour[1]`
// is the whole hour nearest the instant (src/data/README.md), which at 7:10 PM is 7 PM, an hour that has passed. So
// the first hour shown is the first `hour[k]`, k from 1, whose start is after the instant: the data's own `listFrom`
// (`src/data/values.ts`), read here off the two values a screen already holds, the raw of the hour's label (its
// start) and the raw of `place.time`. The hours list, the ring and the Short row all start there.

import type { ScreenProps } from '../contract';

/** The k of the first hour shown: 1 where the values do not say (no time, no label with a start). */
export function firstHourShown(values: ScreenProps['values']): number {
  const now = values.get('place.time')?.raw;
  if (typeof now !== 'number') return 1;
  for (let k = 1; k < values.count('hour'); k += 1) {
    const start = values.get(`hour[${k}].label`)?.raw;
    if (typeof start === 'number' && start > now) return k;
  }
  return 1;
}

/** `count` hours from the first shown, `step` apart (the ring on iPhone shows every second hour). */
export function hoursShown(values: ScreenProps['values'], count: number, step = 1): number[] {
  const first = firstHourShown(values);
  return Array.from({ length: count }, (_, i) => first + i * step);
}
