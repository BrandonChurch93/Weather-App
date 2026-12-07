// `passSizePx` (src/world/pipeline.ts): the size of a pass's picture as ONE pure rule, exported for a drawer's door
// behind the preloader (the vapour's ask by the lead's word of Dec 6, 2026, 10:48 PM MT), and the rule the pipeline
// itself sizes its targets by, when it is made and at a change of the frame's size.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { PASS_LEAST_PX, passRatio, passSizePx, type Layout, type Level, type PipelineConfig } from '../src/world/pipeline';
import { WATER } from '../src/world/water/settings';

const config = JSON.parse(readFileSync(join(__dirname, '..', 'config', 'showcase.json'), 'utf8')) as PipelineConfig & { sizes: Record<Layout, { width: number; height: number; pixelRatio: number }> };
const LAYOUTS: readonly Layout[] = ['desktop', 'ipad', 'iphone'];
const LEVELS: readonly Level[] = ['high', 'medium', 'low'];

describe('the size of a pass\'s picture', () => {
  it('behind: the frame\'s size times the page\'s pixel ratio, held to the level\'s cap; mirror: that times the layout\'s mirror scale', () => {
    for (const layout of LAYOUTS) {
      const { width, height, pixelRatio } = config.sizes[layout];
      for (const level of LEVELS) {
        const cap = config.tiers.budgets[layout][level].pixelRatioCap;
        const ratio = Math.min(pixelRatio, cap);
        const of = { layout, level, capture: false, width, height, pixelRatio };
        expect(passRatio(of, config)).toBe(ratio);
        const [w, h] = passSizePx('behind', of, config);
        expect([w, h]).toEqual([Math.round(width * ratio), Math.round(height * ratio)]);
        expect(passSizePx('mirror', of, config)).toEqual([Math.round(w * WATER.mirrorScale[layout]), Math.round(h * WATER.mirrorScale[layout])]);
      }
    }
  });

  it('a capture draws at the page\'s own pixel ratio whatever the level, and a lower level is never larger', () => {
    for (const layout of LAYOUTS) {
      const { width, height } = config.sizes[layout];
      const pixelRatio = 3; // over every cap
      for (const level of LEVELS) expect(passSizePx('behind', { layout, level, capture: true, width, height, pixelRatio }, config)).toEqual([width * pixelRatio, height * pixelRatio]);
      const live = LEVELS.map((level) => passSizePx('behind', { layout, level, capture: false, width, height, pixelRatio }, config)[0]);
      expect(live[0]).toBeGreaterThanOrEqual(live[1]!);
      expect(live[1]).toBeGreaterThanOrEqual(live[2]!);
    }
  });

  it('no side is under the least, and the same ask gives the same answer', () => {
    const of = { layout: 'iphone' as const, level: 'low' as const, capture: false, width: 0.2, height: 0.2, pixelRatio: 1 };
    expect(passSizePx('behind', of, config)).toEqual([PASS_LEAST_PX, PASS_LEAST_PX]);
    expect(passSizePx('behind', of, config)).toEqual(passSizePx('behind', { ...of }, config));
  });

  it('is the pipeline\'s own rule: its targets are sized by it when it is made and in `resize`, and by nothing else', () => {
    const src = readFileSync(join(__dirname, '..', 'src', 'world', 'pipeline.ts'), 'utf8');
    expect(src).toContain('  let [rtW, rtH] = passSizePx(\'behind\', sizeInHand(), config);\n');
    expect(src).toContain('  const rtMirror = mkRT(...passSizePx(\'mirror\', sizeInHand(), config), true);\n');
    const resize = src.slice(src.indexOf('  function resize(toWidth: number, toHeight: number) {'), src.indexOf('  function drawPart('));
    expect(resize).toContain('    [rtW, rtH] = passSizePx(\'behind\', sizeInHand(), config);\n');
    expect(resize).toContain('    rtMirror.setSize(...passSizePx(\'mirror\', sizeInHand(), config));\n');
    expect(src).not.toMatch(/Math\.round\(width \* pr\)/);
    expect(src).not.toMatch(/Math\.round\(rtW \* ms\)/);
    expect(src).not.toContain('pixelRatioCap;');
  });
});
