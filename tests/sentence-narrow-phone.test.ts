// The sentence under a title on a narrow phone at a raised text size. FOUND Dec 14, 2026 at 320 x 640 at the text
// size 1.3 on Today: the sentence's first line ended past the window's edge and its last letters were cut. The
// phone's type does not narrow with the window (src/ui/type/ease.ts, `typeScale`), so the sentence keeps the largest
// factor at which its widest line ends on the right margin (src/ui/screens/shared/TitleBlock.tsx, `sentenceGrow`).
import { beforeAll, describe, expect, it } from 'vitest';
import { screenValues, setValues } from '../src/data/load';
import { roleWide } from '../src/ui/frame/typeBox';
import { frameLayout } from '../src/ui/layout/layout';
import type { Values } from '../src/ui/screens/contract';
import { sentenceGrow } from '../src/ui/screens/shared/TitleBlock';
import { twoLines } from '../src/ui/screens/shared/words';
import { typeScale } from '../src/ui/type/ease';
import { diskSet, SHOWCASE } from './dataSet';

const INSETS = { top: 20, right: 0, bottom: 0, left: 0 };
let lines: string[] = [];
beforeAll(async () => {
  const values = screenValues(setValues(await diskSet(SHOWCASE), 'showcase'), 'denver-co') as unknown as Values;
  lines = twoLines(values.get('tonight.summary')!.text);
});
/** The widest line's px at the factor `g` on a frame. */
const wide = (s: number, g: number): number => Math.max(...lines.map((line) => roleWide(line, 'sentence', 'iphone'))) * typeScale('iphone', s) * g;

describe('the sentence under a title on a narrow phone', () => {
  it('at the text size 1 nothing is worked, on every window', () => {
    for (const [W, H] of [[320, 640], [360, 780], [393, 852]] as const) {
      const frame = frameLayout(W, H, INSETS);
      expect(sentenceGrow(lines, frame, frame.margin, 1)).toBe(1);
    }
  });

  it('at 320 wide at 1.3 the line would end past the margin; held, it ends on it', () => {
    const frame = frameLayout(320, 640, INSETS);
    expect(frame.layout).toBe('iphone');
    const room = frame.W - 2 * frame.margin;
    expect(wide(frame.s, 1.3)).toBeGreaterThan(room);
    const grow = sentenceGrow(lines, frame, frame.margin, 1.3);
    expect(grow).toBeGreaterThan(1);
    expect(grow).toBeLessThan(1.3);
    expect(wide(frame.s, grow)).toBeLessThanOrEqual(room + 1e-6);
  });

  it('on the reference phone the showcase sentence grows by the whole factor', () => {
    const frame = frameLayout(393, 852, undefined, null, 'iphone');
    expect(wide(frame.s, 1.3)).toBeLessThanOrEqual(frame.W - 2 * frame.margin);
    expect(sentenceGrow(lines, frame, frame.margin, 1.3)).toBe(1.3);
  });

  it('is the phone\'s alone: Short and the wide layouts keep the root\'s factor', () => {
    for (const [W, H] of [[667, 375], [1194, 834], [1440, 900]] as const) {
      const frame = frameLayout(W, H);
      expect(frame.layout).not.toBe('iphone');
      expect(sentenceGrow(lines, frame, frame.margin, 1.3)).toBe(1.3);
    }
  });
});
