// Week's quiet band follows the week's words (src/world/water/stand.ts, weekQuietBand). On a phone on its side the
// interface's short form puts the day names right under the pillars, over the world's Desktop band, and the pillars'
// images lay under the words as bright blots (the type's builder, main d881decf: "MON" 1.92 to 1 at 667x375).
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { WATER } from '../src/world/water/settings';
import { weekQuietBand } from '../src/world/water/stand';

const word = (topShare: number, heightCss: number, share?: number) => ({ rect: { y: (1 - topShare) * heightCss, height: 12 }, ...(share === undefined ? {} : { share }) });

describe("Week's quiet band where the words stand", () => {
  it('is the layout own band to the bit with no blocks, and where the words stand under its lower end', () => {
    for (const layout of ['desktop', 'ipad', 'iphone'] as const) {
      const band = WATER.tightFoot.week[layout];
      expect(weekQuietBand(band, undefined, 792)).toEqual([band[0], band[1]]);
      expect(weekQuietBand(band, [], 792)).toEqual([band[0], band[1]]);
      expect(weekQuietBand(band, [word(band[0] - 0.003, 792)], 792)).toEqual([band[0], band[1]]);
    }
    expect(weekQuietBand(WATER.tightFoot.week.desktop, [word(0.157, 792)], 792), 'Desktop: the day names stand at 0.157 of the height').toEqual([...WATER.tightFoot.week.desktop]);
    expect(weekQuietBand(WATER.tightFoot.week.iphone, [word(0.18, 852)], 852), 'iPhone: at 0.18').toEqual([...WATER.tightFoot.week.iphone]);
  });

  it('is lifted, with its own depth, to the top of the highest word on the lower half of the frame', () => {
    const band = WATER.tightFoot.week.desktop, [low, high] = weekQuietBand(band, [word(0.345, 375), word(0.25, 375)], 375);
    expect(low, 'the quiet is whole from the top of the day names down (0.345 of 375 px)').toBeCloseTo(0.345, 6);
    expect(high - low).toBeCloseTo(band[1] - band[0], 9);
  });

  it('is not lifted by a word that stands inside the layout band: the three fitted bands stand to the bit', () => {
    for (const layout of ['desktop', 'ipad', 'iphone'] as const) {
      const band = WATER.tightFoot.week[layout];
      expect(weekQuietBand(band, [word((band[0] + band[1]) / 2, 834), word(band[1], 834)], 834), layout).toEqual([band[0], band[1]]);
    }
  });

  it('does not read a word on the upper half (the page name and its note stand on the sky)', () => {
    const band = WATER.tightFoot.week.desktop;
    expect(weekQuietBand(band, [word(0.8, 375), word(0.62, 375)], 375)).toEqual([band[0], band[1]]);
  });

  it('rises with the words in a move, by the share they stand at, never at one frame', () => {
    const band = WATER.tightFoot.week.desktop;
    expect(weekQuietBand(band, [word(0.345, 375, 0)], 375)).toEqual([band[0], band[1]]);
    const half = weekQuietBand(band, [word(0.345, 375, 0.5)], 375), whole = weekQuietBand(band, [word(0.345, 375, 1)], 375);
    expect(half[0] - band[0]).toBeCloseTo((whole[0] - band[0]) / 2, 9);
  });

  it('is what the pipeline hands the sea on Week', () => {
    const pipeline = readFileSync(new URL('../src/world/pipeline.ts', import.meta.url), 'utf8');
    expect(pipeline).toContain('weekQuietBand(WATER.tightFoot.week[layout], frame.shade?.blocks, rtH / pr)');
  });
});
