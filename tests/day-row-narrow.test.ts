// The week row on a narrow phone at a raised text size. FOUND Dec 14, 2026 at 320 x 640 at the text size 1.3: the
// first day's name stood over the second's by 1.3 px and a high 1.5 px from the next. The phone's type never goes
// under its given size (src/ui/type/ease.ts, `typeScale`) while the days' step narrows with the window, so the row's
// own text size is held where two neighbours would stand nearer than DAY_CLEAR (src/ui/screens/now/phone.tsx, `weekGrow`).
import { join } from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';
import { screenValues, setValues } from '../src/data/load';
import { labelWide, roleWide } from '../src/ui/frame/typeBox';
import { frameLayout } from '../src/ui/layout/layout';
import type { Values } from '../src/ui/screens/contract';
import { DAY_CLEAR, weekGrow } from '../src/ui/screens/now/phone';
import { typeScale } from '../src/ui/type/ease';
import { diskSet, SHOWCASE } from './dataSet';

let sets: [string, Values][] = [];
beforeAll(async () => {
  const of = async (name: string, folder: string): Promise<[string, Values]> => [name, screenValues(setValues(await diskSet(folder), 'showcase'), 'denver-co') as unknown as Values];
  sets = [await of('the showcase day', SHOWCASE), await of('hot', join(SHOWCASE, '..', 'kinds', 'hot')), await of('stars', join(SHOWCASE, '..', 'kinds', 'stars'))];
});

/** The step between two days and the type's scale on a phone `W` wide, as `phoneParts` hands them. */
function row(W: number, H: number): { step: number; scale: number } {
  const frame = frameLayout(W, H, { top: 20, right: 0, bottom: 0, left: 0 });
  return { step: (frame.W - 2 * frame.margin - 31.4 * frame.s) / 6, scale: typeScale('iphone', frame.s) };
}
/** The least px between two neighbours of the row at the factor `g`, by the widths the type can take at most. */
function least(values: Values, step: number, scale: number, g: number): number {
  let gap = Infinity;
  for (let d = 0; d + 1 < 7; d += 1) {
    const wide = (n: number): number[] => [labelWide(values.get(`day[${n}].name`)?.text, 'iphone'), roleWide(values.get(`day[${n}].high`)?.text, 'value', 'iphone'), roleWide(values.get(`day[${n}].low`)?.text, 'secondLine', 'iphone')];
    wide(d).forEach((w, i) => { gap = Math.min(gap, step - ((w + wide(d + 1)[i]!) / 2) * scale * g); });
  }
  return gap;
}

describe('the week row on a narrow phone at a raised text size', () => {
  it('is the layout\'s own at the text size 1, on every phone', () => {
    for (const [, values] of sets) for (const [W, H] of [[320, 640], [360, 780], [375, 667], [393, 852]] as const) {
      const { step, scale } = row(W, H);
      expect(weekGrow(values, step, scale, 1)).toBe(1);
    }
  });

  it('grows by the whole factor on the reference phone', () => {
    const { step, scale } = row(393, 852);
    for (const [name, values] of sets) for (const f of [1.15, 1.3]) expect(weekGrow(values, step, scale, f), `${name} at ${f}`).toBe(f);
  });

  it('at 320 wide at 1.3 the row is held, and every two neighbours keep the room', () => {
    const { step, scale } = row(320, 640);
    for (const [name, values] of sets) {
      // FOUND: at the whole factor the row does not hold its words.
      expect(least(values, step, scale, 1.3), `${name}, unheld`).toBeLessThan(DAY_CLEAR);
      const grow = weekGrow(values, step, scale, 1.3);
      expect(grow, name).toBeGreaterThanOrEqual(1);
      expect(grow, name).toBeLessThan(1.3);
      // Held over 1 the nearest two keep the room; at 1 the row is the layout's own, as it stands at the text size 1.
      if (grow > 1) expect(least(values, step, scale, grow), name).toBeGreaterThanOrEqual(DAY_CLEAR - 1e-6);
      else expect(least(values, step, scale, 1), name).toBeGreaterThan(0);
    }
  });

  it('never goes under the text size 1, and never over the factor asked', () => {
    for (const [name, values] of sets) for (const [W, H] of [[320, 640], [360, 780], [375, 667], [393, 852]] as const) for (const f of [1.15, 1.3]) {
      const { step, scale } = row(W, H);
      const grow = weekGrow(values, step, scale, f);
      expect(grow, `${name} ${W} at ${f}`).toBeGreaterThanOrEqual(1);
      expect(grow, `${name} ${W} at ${f}`).toBeLessThanOrEqual(f);
    }
  });
});
