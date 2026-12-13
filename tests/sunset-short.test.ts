// Desktop's Now, the Sunset reading's third line: it draws the value's own short form. SEEN Dec 12, 2026 (TYPE's measure,
// 1408 x 792, the made day at 8:30 PM): the line read the long text, "In under a minute", 108 px wide in a part that
// leaves it 100, where the short form "Under a minute" is 94.9 px. The lead's ruling D783.
import { describe, expect, it } from 'vitest';
import * as u from '../src/data/units';
import { readings } from '../src/ui/screens/now/desktop';
import type { ScreenProps, Value } from '../src/ui/screens/contract';

const sunLine = (minutes: number | null, short = true): string | undefined => {
  const held: Record<string, Value> = {
    'sun.next': { text: 'sunset', spoken: 'sunset', raw: 'sunset' },
    'sun.next_time': { text: '8:30 PM', spoken: '8:30 PM', raw: 0 },
  };
  if (minutes !== null) held['sun.until'] = { text: u.writeUntil(minutes), spoken: u.speakUntil(minutes), raw: minutes, ...(short ? { short: u.writeUntil(minutes, 'short') } : {}) };
  const values = { get: (name: string) => held[name] } as unknown as ScreenProps['values'];
  return readings({ values } as ScreenProps).find((r) => r.name === 'sun')?.third;
};

describe("Desktop's Now, the Sunset reading's third line", () => {
  it('draws the short form in the last minute, where the long one overran its part', () => {
    expect(u.writeUntil(0)).toBe('In under a minute');
    expect(sunLine(0)).toBe('Under a minute');
  });
  it('reads as before at every other minute but one: the short form and the shortened long text are the same words', () => {
    expect(sunLine(48)).toBe('In 48 min');
    expect(sunLine(2)).toBe('In 2 min');
    expect(sunLine(59)).toBe('In 59 min');
    expect(sunLine(125)).toBe('In 2 h 5 min');
    for (let m = 2; m <= 24 * 60; m += 1) expect(sunLine(m), String(m)).toBe(sunLine(m, false));
    // One minute before: "In 1 min", where the shortened long text said "In 1 minute".
    expect(sunLine(1)).toBe('In 1 min');
    expect(sunLine(1, false)).toBe('In 1 minute');
  });
  it('a value with no short form still draws its long text shortened, and no value draws no line', () => {
    expect(sunLine(48, false)).toBe('In 48 min');
    expect(sunLine(null)).toBeUndefined();
  });
});
